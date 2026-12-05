import os
import json
import pandas as pd
import pytest
from pydantic import ValidationError
from backend.ml.preprocess import load_and_validate_data, prepare_features_and_target, split_dataset
from backend.experimental.data_loader import (
    get_project_root,
    load_merged_splits,
    sample_sq_training_subset,
    KAGGLE_SOURCE_LABEL,
    SQ_SOURCE_LABEL
)
from backend.experimental.preprocessing import (
    EXPERIMENTAL_FEATURES,
    validate_feature_columns
)
from backend.experimental.evaluate import evaluate_on_source
from backend.experimental.predict import experimental_predictor_instance
from backend.app.main import app
from backend.app.schemas import (
    ExperimentalPredictionRequest,
    PredictionRequest,
    RiskPredictionRequest
)
from backend.app.routes import (
    get_health,
    get_metadata,
    predict_score,
    get_risk_health,
    predict_academic_risk,
    get_experimental_metadata,
    predict_experimental_score,
    get_experimental_random_profile
)

def test_raw_source_datasets_intact():
    root = get_project_root()
    kag_raw = pd.read_csv(os.path.join(root, 'data', 'StudentPerformanceFactors.csv'))
    sq_raw = pd.read_csv(os.path.join(root, 'data', 'raw', 'statistics_quest_student_scores.csv'))
    assert len(kag_raw) == 6607
    assert (kag_raw['Exam_Score'] > 100).sum() == 1
    assert len(sq_raw) == 400
    assert sq_raw.shape[1] == 7
    assert int(sq_raw.isnull().sum().sum()) == 0
    assert int(sq_raw.duplicated().sum()) == 0
    assert int(sq_raw['student_id'].duplicated().sum()) == 0

def test_merged_dataset_and_harmonization():
    root = get_project_root()
    merged = pd.read_csv(os.path.join(root, 'data', 'processed', 'student_scores_experimental_merged.csv'))
    assert len(merged) == 7006
    assert int(merged.isnull().sum().sum()) == 0
    assert int(merged.duplicated().sum()) == 0
    assert merged['record_id'].nunique() == 7006
    assert (merged['Exam_Score'] > 100).sum() == 0
    assert (merged['Exam_Score'] < 0).sum() == 0
    assert set(merged['data_source'].unique()) == {KAGGLE_SOURCE_LABEL, SQ_SOURCE_LABEL}
    assert set(merged['has_tutoring'].unique()) == {0, 1}

    forbidden_cols = {'Sleep_Hours', 'Extracurricular_Activities', 'Access_to_Resources', 'Parental_Involvement'}
    assert forbidden_cols.isdisjoint(set(merged.columns))

    kag_clean, _ = load_and_validate_data(os.path.join(root, 'data', 'StudentPerformanceFactors.csv'))
    kag_merged = merged[merged['data_source'] == KAGGLE_SOURCE_LABEL]
    assert len(kag_merged) == 6606
    expected_tutoring = (kag_clean['Tutoring_Sessions'].values > 0).astype(int)
    assert list(kag_merged['has_tutoring'].values) == list(expected_tutoring)

def test_leakage_free_splits_and_subsampling():
    root = get_project_root()
    _, kag_train, kag_test, sq_train, sq_test = load_merged_splits()
    assert len(kag_train) == 5284
    assert len(kag_test) == 1322
    assert len(sq_train) == 320
    assert len(sq_test) == 80
    assert set(kag_train['record_id']).isdisjoint(set(kag_test['record_id']))
    assert set(sq_train['record_id']).isdisjoint(set(sq_test['record_id']))

    df_prod, _ = load_and_validate_data(os.path.join(root, 'data', 'StudentPerformanceFactors.csv'))
    X_p, y_p = prepare_features_and_target(df_prod)
    _, X_pte, _, y_pte = split_dataset(X_p, y_p, test_size=0.2, random_state=42)
    assert list(kag_test['Exam_Score'].values) == list(y_pte.sort_index().values)
    assert list(kag_test['Previous_Scores'].values) == list(X_pte.sort_index()['Previous_Scores'].values)

    sq_100 = sample_sq_training_subset(sq_train, n_samples=100, random_state=42)
    assert len(sq_100) == 100
    assert set(sq_100['record_id']).issubset(set(sq_train['record_id']))
    assert set(sq_100['record_id']).isdisjoint(set(sq_test['record_id']))

def test_experimental_ml_pipeline_and_metadata():
    root = get_project_root()
    assert experimental_predictor_instance.is_ready()
    meta = experimental_predictor_instance.get_metadata()
    assert meta['features'] == EXPERIMENTAL_FEATURES
    assert meta['experimental'] is True
    assert meta['training_records_total'] == 5604

    with pytest.raises(ValueError):
        df_bad = pd.DataFrame([{'Previous_Scores': 70, 'Attendance': 80, 'Hours_Studied': 10, 'data_source': 'x'}])
        validate_feature_columns(df_bad, EXPERIMENTAL_FEATURES)

    _, _, kag_test, _, sq_test = load_merged_splits()
    kag_res = evaluate_on_source(experimental_predictor_instance.pipeline, kag_test, EXPERIMENTAL_FEATURES)
    sq_res = evaluate_on_source(experimental_predictor_instance.pipeline, sq_test, EXPERIMENTAL_FEATURES)
    assert kag_res['metrics']['r2_score'] == meta['evaluation_metrics']['kaggle_holdout']['r2_score']
    assert sq_res['metrics']['mae'] == meta['evaluation_metrics']['statistics_quest_holdout']['mae']

    prod_meta_path = os.path.join(root, 'backend', 'models', 'model_metadata.json')
    with open(prod_meta_path, 'r', encoding='utf-8') as f:
        prod_meta = json.load(f)
    assert prod_meta['evaluation_metrics']['r2_score'] == 0.7515
    assert prod_meta['evaluation_metrics']['mae'] == 0.9097

def test_api_endpoints_experimental_and_production():
    openapi_spec = app.openapi()
    paths = openapi_spec.get('paths', {})
    assert '/experimental/metadata' in paths
    assert '/experimental/predict' in paths
    assert '/experimental/random-profile' in paths
    assert '/predict' in paths
    assert '/metadata' in paths
    assert '/risk/predict' in paths

    exp_meta = get_experimental_metadata()
    assert exp_meta['experimental'] is True
    assert exp_meta['features'] == EXPERIMENTAL_FEATURES

    rand_profile = get_experimental_random_profile()
    assert set(rand_profile.keys()) == set(EXPERIMENTAL_FEATURES)
    assert 'Exam_Score' not in rand_profile
    assert 0.0 <= rand_profile['Previous_Scores'] <= 100.0
    assert 0.0 <= rand_profile['Attendance'] <= 100.0
    assert 0.0 <= rand_profile['Hours_Studied'] <= 50.0
    assert rand_profile['has_tutoring'] in (0, 1)

    req = ExperimentalPredictionRequest(
        Previous_Scores=75,
        Attendance=90,
        Hours_Studied=15,
        has_tutoring=1
    )
    res = predict_experimental_score(req)
    assert res['experimental'] is True
    assert res['features_used'] == EXPERIMENTAL_FEATURES
    assert isinstance(res['predicted_score'], float)
    assert isinstance(res['raw_predicted_score'], float)
    assert isinstance(res['was_clipped'], bool)

    req_bool = ExperimentalPredictionRequest(
        Previous_Scores=75,
        Attendance=90,
        Hours_Studied=15,
        has_tutoring=True
    )
    res_bool = predict_experimental_score(req_bool)
    assert res_bool['predicted_score'] == res['predicted_score']

    with pytest.raises(ValidationError):
        ExperimentalPredictionRequest(Previous_Scores=75, Attendance=90, Hours_Studied=15, has_tutoring=2)

    with pytest.raises(ValidationError):
        ExperimentalPredictionRequest(Previous_Scores=150, Attendance=90, Hours_Studied=15, has_tutoring=0)

    with pytest.raises(ValidationError):
        ExperimentalPredictionRequest(Previous_Scores=75, Attendance=90, Hours_Studied=-1, has_tutoring=0)

    assert get_health()['model_loaded'] is True
    assert len(get_metadata()['selected_features']) == 8
    assert get_risk_health()['model_loaded'] is True

    prod_req = PredictionRequest(
        Hours_Studied=20.0,
        Attendance=80.0,
        Previous_Scores=75.0,
        Sleep_Hours=7.0,
        Extracurricular_Activities='Yes',
        Tutoring_Sessions=1,
        Access_to_Resources='Medium',
        Parental_Involvement='Medium'
    )
    prod_res = predict_score(prod_req)
    assert len(prod_res['contributions']) == 8
    low_req = PredictionRequest(
        Hours_Studied=1.0,
        Attendance=60.0,
        Previous_Scores=50.0,
        Sleep_Hours=10.0,
        Extracurricular_Activities='No',
        Tutoring_Sessions=0,
        Access_to_Resources='Low',
        Parental_Involvement='Low'
    )
    low_res = predict_score(low_req)
    assert low_res['classification'] == 'Needs Improvement'
    assert low_res['score_band'] == 'needs_improvement'

    risk_req = RiskPredictionRequest(
        age=17,
        studytime=2,
        failures=0,
        absences=4,
        schoolsup='no',
        famsup='yes',
        paid='no',
        activities='no',
        higher='yes',
        internet='yes'
    )
    risk_res = predict_academic_risk(risk_req)
    assert 'predicted_class' in risk_res

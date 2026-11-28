import os
import json
from datetime import datetime, timezone
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold, cross_val_score
from backend.ml.preprocess import load_and_validate_data, prepare_features_and_target, split_dataset
from backend.experimental.data_loader import (
    get_project_root,
    build_and_save_merged_dataset,
    load_merged_splits,
    sample_sq_training_subset,
    KAGGLE_SOURCE_LABEL,
    SQ_SOURCE_LABEL
)
from backend.experimental.preprocessing import (
    EXPERIMENTAL_FEATURES,
    EXPERIMENTAL_NUMERIC_FEATURES,
    ABLATION_THREE_FEATURES,
    EXPERIMENTAL_TARGET,
    validate_feature_columns,
    build_experimental_pipeline
)
from backend.experimental.evaluate import (
    compute_regression_metrics,
    evaluate_score_bands,
    compute_residual_diagnostics,
    evaluate_on_source
)

def evaluate_existing_production_baseline(base_dir):
    prod_model_path = os.path.join(base_dir, 'backend', 'models', 'linear_model.pkl')
    kaggle_csv_path = os.path.join(base_dir, 'data', 'StudentPerformanceFactors.csv')
    prod_pipeline = joblib.load(prod_model_path)
    df_clean, _ = load_and_validate_data(kaggle_csv_path)
    X, y = prepare_features_and_target(df_clean)
    _, X_test, _, y_test = split_dataset(X, y, test_size=0.2, random_state=42)
    y_pred = prod_pipeline.predict(X_test)
    return {
        'model_name': 'Model A: Existing 8-Feature Production Baseline',
        'features': list(X.columns),
        'training_samples': int(len(df_clean) - len(X_test)),
        'training_sources': {KAGGLE_SOURCE_LABEL: int(len(df_clean) - len(X_test)), SQ_SOURCE_LABEL: 0},
        'kaggle_test': {
            'metrics': compute_regression_metrics(y_test.values, y_pred),
            'score_bands': evaluate_score_bands(y_test.values, y_pred),
            'diagnostics': compute_residual_diagnostics(y_test.values, y_pred)
        },
        'statistics_quest_test': None
    }

def train_and_evaluate_variant(model_name, features, train_df, kag_test, sq_test):
    X_train = validate_feature_columns(train_df, features)
    y_train = train_df[EXPERIMENTAL_TARGET].values

    pipeline = build_experimental_pipeline(features)
    cv = KFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=cv, scoring='r2')

    pipeline.fit(X_train, y_train)

    kag_eval = evaluate_on_source(pipeline, kag_test, features)
    sq_eval = evaluate_on_source(pipeline, sq_test, features)

    kag_cnt = int((train_df['data_source'] == KAGGLE_SOURCE_LABEL).sum())
    sq_cnt = int((train_df['data_source'] == SQ_SOURCE_LABEL).sum())

    return pipeline, {
        'model_name': model_name,
        'features': list(features),
        'training_samples': int(len(train_df)),
        'training_sources': {
            KAGGLE_SOURCE_LABEL: kag_cnt,
            SQ_SOURCE_LABEL: sq_cnt
        },
        'cv_r2_mean': round(float(np.mean(cv_scores)), 4),
        'cv_r2_std': round(float(np.std(cv_scores)), 4),
        'kaggle_test': kag_eval,
        'statistics_quest_test': sq_eval
    }

def compute_delta_vs_baseline(candidate_eval, baseline_eval):
    cm = candidate_eval['metrics']
    bm = baseline_eval['metrics']
    return {
        'mae_delta': round(cm['mae'] - bm['mae'], 4),
        'mse_delta': round(cm['mse'] - bm['mse'], 4),
        'rmse_delta': round(cm['rmse'] - bm['rmse'], 4),
        'r2_delta': round(cm['r2_score'] - bm['r2_score'], 4)
    }

def train_and_export_experimental():
    base_dir = get_project_root()
    models_dir = os.path.join(base_dir, 'backend', 'experimental', 'models')
    results_dir = os.path.join(base_dir, 'backend', 'experimental', 'results')
    os.makedirs(models_dir, exist_ok=True)
    os.makedirs(results_dir, exist_ok=True)

    df_merged, kag_stats, sq_stats = build_and_save_merged_dataset()
    _, kag_train, kag_test, sq_train, sq_test = load_merged_splits()

    sq_train_100 = sample_sq_training_subset(sq_train, n_samples=100, random_state=42)

    train_model_b = kag_train.copy()
    train_model_c = pd.concat([kag_train, sq_train], ignore_index=True)
    train_model_d = pd.concat([kag_train, sq_train_100], ignore_index=True)

    model_a_eval = evaluate_existing_production_baseline(base_dir)

    _, model_b_eval = train_and_evaluate_variant(
        'Model B: Original-Data 4-Feature Baseline',
        EXPERIMENTAL_FEATURES,
        train_model_b,
        kag_test,
        sq_test
    )

    pipe_c, model_c_eval = train_and_evaluate_variant(
        'Model C: Synthetic-Augmented 4-Feature Linear Regression (320 SQ)',
        EXPERIMENTAL_FEATURES,
        train_model_c,
        kag_test,
        sq_test
    )

    _, model_d_eval = train_and_evaluate_variant(
        'Model D: 100-Record Augmentation Ablation (100 SQ)',
        EXPERIMENTAL_FEATURES,
        train_model_d,
        kag_test,
        sq_test
    )

    _, model_ablation_3f_eval = train_and_evaluate_variant(
        'Tutoring Ablation: 3-Feature Augmented Linear Regression (320 SQ, No Tutoring)',
        ABLATION_THREE_FEATURES,
        train_model_c,
        kag_test,
        sq_test
    )

    deltas_vs_model_b_on_kaggle = {
        'model_c_320_sq': compute_delta_vs_baseline(model_c_eval['kaggle_test'], model_b_eval['kaggle_test']),
        'model_d_100_sq': compute_delta_vs_baseline(model_d_eval['kaggle_test'], model_b_eval['kaggle_test']),
        'ablation_3f_no_tutoring': compute_delta_vs_baseline(model_ablation_3f_eval['kaggle_test'], model_b_eval['kaggle_test'])
    }

    deltas_vs_model_b_on_sq = {
        'model_c_320_sq': compute_delta_vs_baseline(model_c_eval['statistics_quest_test'], model_b_eval['statistics_quest_test']),
        'model_d_100_sq': compute_delta_vs_baseline(model_d_eval['statistics_quest_test'], model_b_eval['statistics_quest_test']),
        'ablation_3f_no_tutoring': compute_delta_vs_baseline(model_ablation_3f_eval['statistics_quest_test'], model_b_eval['statistics_quest_test'])
    }

    preprocessor = pipe_c.named_steps['preprocessor']
    scaler = preprocessor.named_transformers_['numeric']
    regressor = pipe_c.named_steps['model']

    coef_values = [float(c) for c in regressor.coef_]
    coefficients = {name: round(coef_values[idx], 4) for idx, name in enumerate(EXPERIMENTAL_FEATURES)}

    feature_ranges = {}
    input_defaults = {}
    for col in EXPERIMENTAL_NUMERIC_FEATURES:
        feature_ranges[col] = {
            'min': round(float(train_model_c[col].min()), 1),
            'max': round(float(train_model_c[col].max()), 1),
            'mean': round(float(train_model_c[col].mean()), 2),
            'median': round(float(train_model_c[col].median()), 1),
            'std': round(float(train_model_c[col].std()), 2)
        }
        input_defaults[col] = round(float(train_model_c[col].median()), 1)

    feature_ranges['has_tutoring'] = {'options': [0, 1]}
    input_defaults['has_tutoring'] = int(train_model_c['has_tutoring'].mode()[0])

    low_score_counts = {
        'kaggle_total_below_55': int((df_merged[df_merged['data_source'] == KAGGLE_SOURCE_LABEL]['Exam_Score'] < 55).sum()),
        'kaggle_train_below_55': int((kag_train['Exam_Score'] < 55).sum()),
        'kaggle_test_below_55': int((kag_test['Exam_Score'] < 55).sum()),
        'statistics_quest_total_below_55': int((df_merged[df_merged['data_source'] == SQ_SOURCE_LABEL]['Exam_Score'] < 55).sum()),
        'statistics_quest_train_320_below_55': int((sq_train['Exam_Score'] < 55).sum()),
        'statistics_quest_train_100_below_55': int((sq_train_100['Exam_Score'] < 55).sum()),
        'statistics_quest_test_below_55': int((sq_test['Exam_Score'] < 55).sum())
    }

    metadata = {
        'model_name': 'Synthetic-Augmented 4-Feature Linear Regression',
        'model_version': '1.0',
        'model_type': 'Multiple Linear Regression (Experimental)',
        'experimental': True,
        'features': EXPERIMENTAL_FEATURES,
        'target_variable': EXPERIMENTAL_TARGET,
        'dataset_sources': [
            KAGGLE_SOURCE_LABEL,
            SQ_SOURCE_LABEL
        ],
        'provenance_and_caveats': {
            'kaggle_source': 'Student Performance Factors (Kaggle), 6,606 cleaned records (row with Exam_Score=101 excluded).',
            'statistics_quest_source': 'Statistics Quest Student Exam Scores (CC0-1.0, deterministic synthetic seed 20241022), 400 fictional grade-11 mathematics records.',
            'synthetic_caveat': 'Both datasets reflect synthetic or non-institutional patterns. Performance on Statistics Quest holdout data does not validate real-world student accuracy, and real-world low-score (<55) performance remains unverified.'
        },
        'training_records_total': int(len(train_model_c)),
        'training_counts_by_source': {
            KAGGLE_SOURCE_LABEL: int(len(kag_train)),
            SQ_SOURCE_LABEL: int(len(sq_train))
        },
        'testing_counts_by_source': {
            KAGGLE_SOURCE_LABEL: int(len(kag_test)),
            SQ_SOURCE_LABEL: int(len(sq_test))
        },
        'low_score_below_55_counts': low_score_counts,
        'training_random_seeds': {
            'kaggle_split_seed': 42,
            'statistics_quest_split_seed': 42,
            'sq_100_sample_seed': 42,
            'kfold_cv_seed': 42
        },
        'split_configuration': {
            'kaggle_split': '80:20 random split matching exact production baseline (5,284 train / 1,322 test)',
            'statistics_quest_split': '80:20 stratified by (Exam_Score < 55) (320 train / 80 test)',
            'sq_100_ablation_subset': '100 records stratified from 320 SQ training records without replacement'
        },
        'feature_mapping_details': {
            'Previous_Scores': 'Direct 0-100 mapping (Kaggle Previous_Scores <- SQ prior_score). Context differs: general exam vs grade-11 math.',
            'Attendance': 'Direct 0-100% mapping (Kaggle Attendance <- SQ attendance_pct).',
            'Hours_Studied': 'Direct weekly hours mapping (Kaggle Hours_Studied <- SQ study_hours_week). Covariate shift: Kaggle mean ~20.0 hrs/wk vs SQ single-subject math mean ~4.81 hrs/wk.',
            'has_tutoring': 'Lossy binary coarsening: Kaggle (Tutoring_Sessions > 0 -> 1 else 0), SQ (tutoring == True -> 1 else 0). Preserves zero fabrication of session counts.',
            'excluded_features': ['Sleep_Hours', 'Extracurricular_Activities', 'Access_to_Resources', 'Parental_Involvement']
        },
        'training_date': datetime.now(timezone.utc).isoformat(),
        'intercept': round(float(regressor.intercept_), 4),
        'coefficients': coefficients,
        'scaler_params': {
            'mean': [round(float(m), 6) for m in scaler.mean_],
            'scale': [round(float(s), 6) for s in scaler.scale_]
        },
        'feature_ranges': feature_ranges,
        'input_defaults': input_defaults,
        'score_range_evaluated': {
            'kaggle_test': [model_c_eval['kaggle_test']['metrics']['actual_min'], model_c_eval['kaggle_test']['metrics']['actual_max']],
            'statistics_quest_test': [model_c_eval['statistics_quest_test']['metrics']['actual_min'], model_c_eval['statistics_quest_test']['metrics']['actual_max']]
        },
        'predictions_clipped_for_api_display': True,
        'clip_range': [0.0, 100.0],
        'evaluation_metrics': {
            'kaggle_holdout': model_c_eval['kaggle_test']['metrics'],
            'statistics_quest_holdout': model_c_eval['statistics_quest_test']['metrics'],
            'cv_r2_mean': model_c_eval['cv_r2_mean'],
            'cv_r2_std': model_c_eval['cv_r2_std'],
            'kaggle_score_bands': model_c_eval['kaggle_test']['score_bands'],
            'statistics_quest_score_bands': model_c_eval['statistics_quest_test']['score_bands']
        },
        'limitations': [
            'Experimental model is trained on a blend of synthetic/non-real datasets and is NOT a validated replacement for the production 8-feature model.',
            'Zero original Kaggle records fall below 55, so all <55 evaluations reflect only 5 held-out synthetic Statistics Quest records.',
            'Covariate shift exists between Kaggle Hours_Studied (mean ~20.0 hrs/wk) and Statistics Quest study_hours_week (mean ~4.81 hrs/wk).',
            'Binary coarsening into has_tutoring discards monthly tutoring frequency (1 to 8 sessions) available in the original Kaggle dataset.',
            'All 4 lifestyle/resource features (Sleep_Hours, Extracurricular_Activities, Access_to_Resources, Parental_Involvement) are omitted.'
        ]
    }

    diagnostics = {
        'dataset_audits': {
            'kaggle': kag_stats,
            'statistics_quest': sq_stats,
            'merged_total_records': int(len(df_merged)),
            'low_score_below_55_counts': low_score_counts
        },
        'models': {
            'model_a_production_8f': model_a_eval,
            'model_b_kaggle_4f': model_b_eval,
            'model_c_augmented_320_4f': model_c_eval,
            'model_d_augmented_100_4f': model_d_eval,
            'ablation_augmented_320_3f_no_tutoring': model_ablation_3f_eval
        },
        'comparisons_vs_model_b': {
            'on_untouched_kaggle_test': deltas_vs_model_b_on_kaggle,
            'on_statistics_quest_test': deltas_vs_model_b_on_sq
        }
    }

    model_path = os.path.join(models_dir, 'experimental_linear_model.pkl')
    metadata_path = os.path.join(models_dir, 'experimental_metadata.json')
    diagnostics_path = os.path.join(results_dir, 'evaluation_diagnostics.json')

    joblib.dump(pipe_c, model_path)
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)
    with open(diagnostics_path, 'w', encoding='utf-8') as f:
        json.dump(diagnostics, f, indent=2)

    return metadata, diagnostics

if __name__ == '__main__':
    meta, diag = train_and_export_experimental()
    print('=== EXPERIMENTAL TRAINING & EVALUATION COMPLETE ===')
    for key, m in diag['models'].items():
        km = m['kaggle_test']['metrics']
        sm = m['statistics_quest_test']['metrics'] if m['statistics_quest_test'] else None
        print(f"{key} (train={m['training_samples']}):")
        print(f"  Kaggle Test (n={km['count']}): R2={km['r2_score']}, MAE={km['mae']}, MSE={km['mse']}, RMSE={km['rmse']}, PredRange=[{km['predicted_min']}, {km['predicted_max']}]")
        if sm:
            b55 = m['statistics_quest_test']['score_bands']['below_55']
            print(f"  SQ Test     (n={sm['count']}): R2={sm['r2_score']}, MAE={sm['mae']}, MSE={sm['mse']}, RMSE={sm['rmse']}, PredRange=[{sm['predicted_min']}, {sm['predicted_max']}] | <55(n={b55['count']}): MAE={b55['mae']}, RMSE={b55['rmse']}")

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from backend.ml.preprocess import (
    load_and_validate_data,
    prepare_features_and_target,
    split_dataset,
    build_preprocessor,
    build_baseline_preprocessor,
    NUMERICAL_FEATURES,
    CATEGORICAL_FEATURES,
    FEATURE_COLUMNS,
    TARGET_COLUMN,
    BASELINE_FEATURE_COLUMNS
)
from backend.ml.evaluate import detailed_evaluation

def compute_theoretical_ceiling(pipeline, feature_ranges, coef_dict):
    sleep_best = 4.0 if coef_dict.get('Sleep_Hours', 0.0) < 0 else 10.0
    num_extremes = {
        'Hours_Studied': float(feature_ranges['Hours_Studied']['max']),
        'Attendance': float(feature_ranges['Attendance']['max']),
        'Previous_Scores': float(feature_ranges['Previous_Scores']['max']),
        'Sleep_Hours': sleep_best,
        'Tutoring_Sessions': float(feature_ranges['Tutoring_Sessions']['max'])
    }
    
    rows = []
    for ec in ['No', 'Yes']:
        for ar in ['Low', 'Medium', 'High']:
            for pi in ['Low', 'Medium', 'High']:
                row = dict(num_extremes)
                row['Extracurricular_Activities'] = ec
                row['Access_to_Resources'] = ar
                row['Parental_Involvement'] = pi
                rows.append(row)
    
    grid_df = pd.DataFrame(rows)[FEATURE_COLUMNS]
    preds = pipeline.predict(grid_df)
    return round(float(np.max(preds)), 2)

def train_and_export():
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data_path = os.path.join(base_dir, 'data', 'StudentPerformanceFactors.csv')
    models_dir = os.path.join(base_dir, 'backend', 'models')
    os.makedirs(models_dir, exist_ok=True)

    df_clean, cleaning_stats = load_and_validate_data(data_path)

    X_base, y_base = prepare_features_and_target(df_clean, BASELINE_FEATURE_COLUMNS)
    X_tr_base, X_te_base, y_tr_base, y_te_base = split_dataset(X_base, y_base, test_size=0.2, random_state=42)

    pipe_baseline = Pipeline([
        ('preprocessor', build_baseline_preprocessor()),
        ('regressor', LinearRegression())
    ])
    pipe_baseline.fit(X_tr_base, y_tr_base)
    eval_baseline = detailed_evaluation(
        pipe_baseline,
        X_tr_base,
        y_tr_base,
        X_te_base,
        y_te_base,
        X_base,
        y_base
    )

    X_prod, y_prod = prepare_features_and_target(df_clean, FEATURE_COLUMNS)
    X_tr_prod, X_te_prod, y_tr_prod, y_te_prod = split_dataset(X_prod, y_prod, test_size=0.2, random_state=42)

    pipe_production = Pipeline([
        ('preprocessor', build_preprocessor()),
        ('regressor', LinearRegression())
    ])
    pipe_production.fit(X_tr_prod, y_tr_prod)
    eval_production = detailed_evaluation(
        pipe_production,
        X_tr_prod,
        y_tr_prod,
        X_te_prod,
        y_te_prod,
        X_prod,
        y_prod
    )

    regressor = pipe_production.named_steps['regressor']
    fitted_preprocessor = pipe_production.named_steps['preprocessor']
    scaler = fitted_preprocessor.named_transformers_['num']

    coefs = [float(c) for c in regressor.coef_]
    intercept = float(regressor.intercept_)

    encoded_feature_names = [
        'Hours_Studied',
        'Attendance',
        'Previous_Scores',
        'Sleep_Hours',
        'Tutoring_Sessions',
        'Extracurricular_Activities_Yes',
        'Access_to_Resources_Medium',
        'Access_to_Resources_High',
        'Parental_Involvement_Medium',
        'Parental_Involvement_High'
    ]

    coef_dict = {name: round(coefs[idx], 4) for idx, name in enumerate(encoded_feature_names)}

    feature_ranges = {}
    input_defaults = {}
    for col in NUMERICAL_FEATURES:
        feature_ranges[col] = {
            'min': float(X_tr_prod[col].min()),
            'max': float(X_tr_prod[col].max()),
            'mean': round(float(X_tr_prod[col].mean()), 2),
            'median': round(float(X_tr_prod[col].median()), 2),
            'std': round(float(X_tr_prod[col].std()), 2)
        }
        input_defaults[col] = int(X_tr_prod[col].median()) if col == 'Tutoring_Sessions' else round(float(X_tr_prod[col].median()), 1)

    for col in CATEGORICAL_FEATURES:
        mode_val = str(X_tr_prod[col].mode()[0])
        feature_ranges[col] = {
            'options': ['Low', 'Medium', 'High'] if col in ['Access_to_Resources', 'Parental_Involvement'] else ['No', 'Yes']
        }
        input_defaults[col] = mode_val

    theoretical_max = compute_theoretical_ceiling(pipe_production, feature_ranges, coef_dict)

    model_comparison = {
        'baseline_5_features': {
            'model_name': 'Five-Feature Baseline Model',
            'features': BASELINE_FEATURE_COLUMNS,
            'features_count': 5,
            'r2_score': eval_baseline['r2_score'],
            'mae': eval_baseline['mae'],
            'mse': eval_baseline['mse'],
            'rmse': eval_baseline['rmse'],
            'cv_r2_mean': eval_baseline['cv_r2_mean'],
            'cv_r2_std': eval_baseline['cv_r2_std'],
            'max_prediction_observed': eval_baseline['prediction_distribution']['max'],
            'theoretical_ceiling': 79.61,
            'predictions_gt_80_count': eval_baseline['prediction_distribution']['count_gt_80']
        },
        'production_8_features': {
            'model_name': 'Eight-Feature Production Model',
            'features': FEATURE_COLUMNS,
            'features_count': 8,
            'r2_score': eval_production['r2_score'],
            'mae': eval_production['mae'],
            'mse': eval_production['mse'],
            'rmse': eval_production['rmse'],
            'cv_r2_mean': eval_production['cv_r2_mean'],
            'cv_r2_std': eval_production['cv_r2_std'],
            'max_prediction_observed': eval_production['prediction_distribution']['max'],
            'theoretical_ceiling': theoretical_max,
            'predictions_gt_80_count': eval_production['prediction_distribution']['count_gt_80']
        }
    }

    metadata = {
        'project_name': 'ScorePredict — Student Performance Score Predictor',
        'algorithm': 'Multiple Linear Regression',
        'dataset_source': 'Student Performance Factors (Kaggle)',
        'target_variable': TARGET_COLUMN,
        'selected_features': FEATURE_COLUMNS,
        'numerical_features': NUMERICAL_FEATURES,
        'categorical_features': CATEGORICAL_FEATURES,
        'training_samples': int(len(X_tr_prod)),
        'testing_samples': int(len(X_te_prod)),
        'cleaning_info': cleaning_stats,
        'evaluation_metrics': {
            'mae': eval_production['mae'],
            'mse': eval_production['mse'],
            'rmse': eval_production['rmse'],
            'r2_score': eval_production['r2_score'],
            'cv_r2_mean': eval_production['cv_r2_mean'],
            'cv_r2_std': eval_production['cv_r2_std']
        },
        'model_comparison': model_comparison,
        'high_score_analysis': {
            'actual_gt_80_count': eval_production['actual_distribution']['count_gt_80'],
            'actual_gt_80_pct': round((eval_production['actual_distribution']['count_gt_80'] / len(df_clean)) * 100, 2),
            'actual_gt_85_count': eval_production['actual_distribution']['count_gt_85'],
            'actual_gt_90_count': eval_production['actual_distribution']['count_gt_90'],
            'predicted_gt_80_count': eval_production['prediction_distribution']['count_gt_80'],
            'max_prediction_observed': eval_production['prediction_distribution']['max'],
            'theoretical_ceiling': theoretical_max,
            'can_predict_above_80': bool(theoretical_max >= 80.0)
        },
        'intercept': round(intercept, 4),
        'coefficients': coef_dict,
        'scaler_params': {
            'mean': [float(m) for m in scaler.mean_],
            'scale': [float(s) for s in scaler.scale_]
        },
        'feature_ranges': feature_ranges,
        'input_defaults': input_defaults,
        'score_bands': {
            'strong': {'min': 75, 'max': 100, 'label': 'Strong'},
            'on_track': {'min': 50, 'max': 74.99, 'label': 'On Track'},
            'at_risk': {'min': 0, 'max': 49.99, 'label': 'At Risk'}
        }
    }

    model_path = os.path.join(models_dir, 'linear_model.pkl')
    metadata_path = os.path.join(models_dir, 'model_metadata.json')

    joblib.dump(pipe_production, model_path)
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)

    return metadata

if __name__ == '__main__':
    res = train_and_export()
    print('8-Feature Model Training Complete!')
    print('Baseline 5-feature R2:', res['model_comparison']['baseline_5_features']['r2_score'], 'MAE:', res['model_comparison']['baseline_5_features']['mae'])
    print('Production 8-feature R2:', res['model_comparison']['production_8_features']['r2_score'], 'MAE:', res['model_comparison']['production_8_features']['mae'])
    print('Theoretical Ceiling:', res['high_score_analysis']['theoretical_ceiling'])

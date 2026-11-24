import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier
from sklearn.pipeline import Pipeline
from backend.risk_model.preprocess import (
    load_and_validate_risk_data,
    prepare_risk_features_and_target,
    split_risk_dataset,
    build_risk_preprocessor,
    RISK_NUMERICAL_FEATURES,
    RISK_CATEGORICAL_FEATURES,
    RISK_FEATURE_COLUMNS,
    RISK_TARGET_COLUMN,
    STUDYTIME_MAPPING,
    FAILURES_MAPPING
)
from backend.risk_model.evaluate import evaluate_risk_classifier, cross_validate_risk_model

def train_and_export_risk_model():
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data_path = os.path.join(base_dir, 'data', 'student-mat.csv')
    models_dir = os.path.join(base_dir, 'backend', 'risk_model', 'models')
    os.makedirs(models_dir, exist_ok=True)

    df_clean, cleaning_stats = load_and_validate_risk_data(data_path)
    X, y = prepare_risk_features_and_target(df_clean)
    X_train, X_test, y_train, y_test = split_risk_dataset(X, y, test_size=0.2, random_state=42)

    dummy_pipe = Pipeline([
        ('preprocessor', build_risk_preprocessor()),
        ('classifier', DummyClassifier(strategy='most_frequent'))
    ])
    dummy_pipe.fit(X_train, y_train)
    dummy_eval = evaluate_risk_classifier(dummy_pipe, X_test, y_test, threshold=0.5)

    log_reg = LogisticRegression(random_state=42, class_weight='balanced', max_iter=1000)
    risk_pipeline = Pipeline([
        ('preprocessor', build_risk_preprocessor()),
        ('classifier', log_reg)
    ])

    cv_results = cross_validate_risk_model(risk_pipeline, X_train, y_train, threshold=0.45)

    risk_pipeline.fit(X_train, y_train)
    test_eval = evaluate_risk_classifier(risk_pipeline, X_test, y_test, threshold=0.45)

    classifier = risk_pipeline.named_steps['classifier']
    preprocessor = risk_pipeline.named_steps['preprocessor']
    scaler = preprocessor.named_transformers_['num']

    coefs = classifier.coef_[0].tolist()
    intercept = float(classifier.intercept_[0])

    encoded_feature_names = [
        'age',
        'studytime',
        'failures',
        'absences',
        'schoolsup_yes',
        'famsup_yes',
        'paid_yes',
        'activities_yes',
        'higher_yes',
        'internet_yes'
    ]

    feature_impacts = []
    display_names = {
        'age': 'Student Age',
        'studytime': 'Weekly Study Time',
        'failures': 'Past Class Failures',
        'absences': 'School Absences',
        'schoolsup_yes': 'School Extra Support (Yes)',
        'famsup_yes': 'Family Educational Support (Yes)',
        'paid_yes': 'Extra Paid Classes (Yes)',
        'activities_yes': 'Extracurricular Activities (Yes)',
        'higher_yes': 'Wants Higher Education (Yes)',
        'internet_yes': 'Home Internet Access (Yes)'
    }

    for idx, name in enumerate(encoded_feature_names):
        c = coefs[idx]
        odds_ratio = float(np.exp(c))
        feature_impacts.append({
            'feature': name,
            'display_name': display_names[name],
            'coefficient': round(c, 4),
            'odds_ratio': round(odds_ratio, 4),
            'impact_direction': 'Increases Risk' if c > 0 else 'Reduces Risk'
        })

    feature_ranges = {}
    input_defaults = {}

    feature_ranges['age'] = {
        'type': 'numerical',
        'min': int(X_train['age'].min()),
        'max': int(X_train['age'].max()),
        'median': int(X_train['age'].median())
    }
    input_defaults['age'] = int(X_train['age'].median())

    feature_ranges['studytime'] = {
        'type': 'ordinal',
        'options': [
            {'value': 1, 'label': STUDYTIME_MAPPING[1]},
            {'value': 2, 'label': STUDYTIME_MAPPING[2]},
            {'value': 3, 'label': STUDYTIME_MAPPING[3]},
            {'value': 4, 'label': STUDYTIME_MAPPING[4]}
        ],
        'default': int(X_train['studytime'].median())
    }
    input_defaults['studytime'] = int(X_train['studytime'].median())

    feature_ranges['failures'] = {
        'type': 'ordinal',
        'options': [
            {'value': 0, 'label': FAILURES_MAPPING[0]},
            {'value': 1, 'label': FAILURES_MAPPING[1]},
            {'value': 2, 'label': FAILURES_MAPPING[2]},
            {'value': 3, 'label': FAILURES_MAPPING[3]}
        ],
        'default': int(X_train['failures'].median())
    }
    input_defaults['failures'] = int(X_train['failures'].median())

    feature_ranges['absences'] = {
        'type': 'numerical',
        'min': int(X_train['absences'].min()),
        'max': int(X_train['absences'].max()),
        'median': int(X_train['absences'].median())
    }
    input_defaults['absences'] = int(X_train['absences'].median())

    for col in RISK_CATEGORICAL_FEATURES:
        mode_val = str(X_train[col].mode()[0])
        feature_ranges[col] = {
            'type': 'binary',
            'options': ['no', 'yes']
        }
        input_defaults[col] = mode_val

    metadata = {
        'module_name': 'Academic Risk Detection',
        'algorithm': 'Logistic Regression (Class-Weighted)',
        'dataset': {
            'name': 'UCI Student Performance — Mathematics (student-mat.csv)',
            'citation': 'Cortez, P. (2008). Student Performance. UCI Machine Learning Repository. DOI: 10.24432/C5TG7T.',
            'license': 'CC BY 4.0',
            'total_records': cleaning_stats['cleaned_records'],
            'at_risk_records': cleaning_stats['at_risk_count'],
            'pass_records': cleaning_stats['pass_count'],
            'at_risk_prevalence': cleaning_stats['at_risk_prevalence'],
            'target_rule': 'At Risk (G3 < 10) vs Likely to Pass (G3 >= 10)',
            'training_samples': int(len(X_train)),
            'testing_samples': int(len(X_test))
        },
        'decision_threshold': 0.45,
        'evaluation': {
            'logistic_regression': test_eval,
            'cross_validation_5fold': cv_results,
            'dummy_baseline': dummy_eval
        },
        'intercept': round(intercept, 4),
        'feature_impacts': feature_impacts,
        'feature_ranges': feature_ranges,
        'input_defaults': input_defaults,
        'features_list': RISK_FEATURE_COLUMNS,
        'model_ready': True
    }

    model_path = os.path.join(models_dir, 'academic_risk_model.pkl')
    metadata_path = os.path.join(models_dir, 'risk_metadata.json')

    joblib.dump(risk_pipeline, model_path)
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)

    return metadata

if __name__ == '__main__':
    res = train_and_export_risk_model()
    print('Risk Model Training Complete!')
    print('Logistic Reg Balanced Acc:', res['evaluation']['logistic_regression']['balanced_accuracy'])
    print('Logistic Reg ROC-AUC:', res['evaluation']['logistic_regression']['roc_auc'])
    print('Logistic Reg F1:', res['evaluation']['logistic_regression']['f1_score'])
    print('Dummy Baseline Balanced Acc:', res['evaluation']['dummy_baseline']['balanced_accuracy'])

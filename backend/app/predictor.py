import os
import json
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, List
from backend.ml.preprocess import (
    load_and_validate_data,
    NUMERICAL_FEATURES,
    CATEGORICAL_FEATURES,
    FEATURE_COLUMNS,
    TARGET_COLUMN
)

from backend.risk_model.predictor import risk_predictor_instance

class Predictor:
    def __init__(self):
        self.base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.models_dir = os.path.join(self.base_dir, 'backend', 'models')
        self.data_path = os.path.join(self.base_dir, 'data', 'StudentPerformanceFactors.csv')
        self.model_path = os.path.join(self.models_dir, 'linear_model.pkl')
        self.metadata_path = os.path.join(self.models_dir, 'model_metadata.json')
        self.pipeline = None
        self.metadata = None
        self.insights_cache = None
        self.load_model()

    def load_model(self):
        if os.path.exists(self.model_path) and os.path.exists(self.metadata_path):
            self.pipeline = joblib.load(self.model_path)
            with open(self.metadata_path, 'r', encoding='utf-8') as f:
                self.metadata = json.load(f)
            return True
        return False

    def is_ready(self) -> bool:
        return self.pipeline is not None and self.metadata is not None

    def get_metadata(self) -> Dict[str, Any]:
        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Model artifacts are not loaded.")
        result = dict(self.metadata)
        result['model_ready'] = True
        return result

    def sample_random_profile(self) -> Dict[str, Any]:
        df_clean, _ = load_and_validate_data(self.data_path)
        row = df_clean[FEATURE_COLUMNS].sample(n=1, random_state=None).iloc[0]
        return {
            'Hours_Studied': float(row['Hours_Studied']),
            'Attendance': float(row['Attendance']),
            'Previous_Scores': float(row['Previous_Scores']),
            'Sleep_Hours': float(row['Sleep_Hours']),
            'Extracurricular_Activities': str(row['Extracurricular_Activities']),
            'Tutoring_Sessions': int(row['Tutoring_Sessions']),
            'Access_to_Resources': str(row['Access_to_Resources']),
            'Parental_Involvement': str(row['Parental_Involvement'])
        }

    def classify_score(self, score: float) -> tuple[str, str]:
        if score < 55.0 or score > 100.0:
            return 'Outside Observed Training Range', 'outside_range'
        elif score >= 75.0:
            return 'Higher Score Range', 'higher_range'
        elif score >= 60.0:
            return 'Typical Score Range', 'typical_range'
        else:
            return 'Lower Score Range', 'lower_range'

    def predict(self, input_dict: Dict[str, Any]) -> Dict[str, Any]:
        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Model is not initialized.")

        input_df = pd.DataFrame([input_dict])[FEATURE_COLUMNS]
        predicted_score = float(self.pipeline.predict(input_df)[0])
        predicted_score_clamped = max(0.0, min(100.0, predicted_score))
        classification, score_band = self.classify_score(predicted_score_clamped)

        preprocessor = self.pipeline.named_steps['preprocessor']
        regressor = self.pipeline.named_steps['regressor']
        
        transformed = preprocessor.transform(input_df)[0]
        coefs = regressor.coef_
        intercept = float(regressor.intercept_)

        feature_display_names = {
            'Hours_Studied': 'Study Hours per Week',
            'Attendance': 'Attendance Percentage',
            'Previous_Scores': 'Previous Examination Score',
            'Sleep_Hours': 'Sleep Hours per Night',
            'Tutoring_Sessions': 'Tutoring Sessions per Month',
            'Extracurricular_Activities': 'Extracurricular Activities',
            'Access_to_Resources': 'Access to Educational Resources',
            'Parental_Involvement': 'Parental Involvement Level'
        }

        contributions_list = [
            {
                'feature': 'Hours_Studied',
                'display_name': feature_display_names['Hours_Studied'],
                'value': float(input_dict['Hours_Studied']),
                'contribution': round(float(transformed[0] * coefs[0]), 3)
            },
            {
                'feature': 'Attendance',
                'display_name': feature_display_names['Attendance'],
                'value': float(input_dict['Attendance']),
                'contribution': round(float(transformed[1] * coefs[1]), 3)
            },
            {
                'feature': 'Previous_Scores',
                'display_name': feature_display_names['Previous_Scores'],
                'value': float(input_dict['Previous_Scores']),
                'contribution': round(float(transformed[2] * coefs[2]), 3)
            },
            {
                'feature': 'Sleep_Hours',
                'display_name': feature_display_names['Sleep_Hours'],
                'value': float(input_dict['Sleep_Hours']),
                'contribution': round(float(transformed[3] * coefs[3]), 3)
            },
            {
                'feature': 'Tutoring_Sessions',
                'display_name': feature_display_names['Tutoring_Sessions'],
                'value': int(input_dict['Tutoring_Sessions']),
                'contribution': round(float(transformed[4] * coefs[4]), 3)
            },
            {
                'feature': 'Extracurricular_Activities',
                'display_name': feature_display_names['Extracurricular_Activities'],
                'value': str(input_dict['Extracurricular_Activities']),
                'contribution': round(float(transformed[5] * coefs[5]), 3)
            },
            {
                'feature': 'Access_to_Resources',
                'display_name': feature_display_names['Access_to_Resources'],
                'value': str(input_dict['Access_to_Resources']),
                'contribution': round(float(transformed[6] * coefs[6] + transformed[7] * coefs[7]), 3)
            },
            {
                'feature': 'Parental_Involvement',
                'display_name': feature_display_names['Parental_Involvement'],
                'value': str(input_dict['Parental_Involvement']),
                'contribution': round(float(transformed[8] * coefs[8] + transformed[9] * coefs[9]), 3)
            }
        ]

        reconstructed_score = round(intercept + sum(c['contribution'] for c in contributions_list), 3)

        ranges = self.metadata.get('feature_ranges', {})
        study_max = float(ranges.get('Hours_Studied', {}).get('max', 44.0))
        att_max = float(ranges.get('Attendance', {}).get('max', 100.0))
        prev_max = float(ranges.get('Previous_Scores', {}).get('max', 100.0))
        sleep_max = float(ranges.get('Sleep_Hours', {}).get('max', 10.0))
        tutoring_max = int(ranges.get('Tutoring_Sessions', {}).get('max', 8))

        what_if_list = []

        study_orig = float(input_dict['Hours_Studied'])
        if study_orig + 1.0 <= study_max:
            mod_dict = dict(input_dict, Hours_Studied=study_orig + 1.0)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'study_plus_1',
                'title': '+1 hour of study per week',
                'description': 'Estimated impact of studying 1 additional hour each week',
                'factor': 'Study Hours',
                'change_description': f'{study_orig} hrs -> {study_orig + 1.0} hrs/week',
                'original_value': study_orig,
                'modified_value': study_orig + 1.0,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'study_plus_1',
                'title': '+1 hour of study per week',
                'description': 'Study hours at maximum dataset boundary',
                'factor': 'Study Hours',
                'change_description': 'Maximum boundary reached',
                'original_value': study_orig,
                'modified_value': study_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        att_orig = float(input_dict['Attendance'])
        if att_orig + 5.0 <= att_max:
            mod_dict = dict(input_dict, Attendance=att_orig + 5.0)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'attendance_plus_5',
                'title': '+5% classroom attendance',
                'description': 'Estimated impact of improving classroom attendance by 5%',
                'factor': 'Attendance',
                'change_description': f'{att_orig}% -> {att_orig + 5.0}%',
                'original_value': att_orig,
                'modified_value': att_orig + 5.0,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'attendance_plus_5',
                'title': '+5% classroom attendance',
                'description': 'Attendance at maximum dataset boundary',
                'factor': 'Attendance',
                'change_description': 'Maximum boundary reached',
                'original_value': att_orig,
                'modified_value': att_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        prev_orig = float(input_dict['Previous_Scores'])
        if prev_orig + 1.0 <= prev_max:
            mod_dict = dict(input_dict, Previous_Scores=prev_orig + 1.0)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'previous_plus_1',
                'title': '+1 mark in previous exam',
                'description': 'Estimated impact of a 1-mark improvement in prior academic performance',
                'factor': 'Previous Scores',
                'change_description': f'{prev_orig} pts -> {prev_orig + 1.0} pts',
                'original_value': prev_orig,
                'modified_value': prev_orig + 1.0,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'previous_plus_1',
                'title': '+1 mark in previous exam',
                'description': 'Previous score at maximum boundary',
                'factor': 'Previous Scores',
                'change_description': 'Maximum boundary reached',
                'original_value': prev_orig,
                'modified_value': prev_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        sleep_orig = float(input_dict['Sleep_Hours'])
        if sleep_orig + 1.0 <= sleep_max:
            mod_dict = dict(input_dict, Sleep_Hours=sleep_orig + 1.0)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'sleep_plus_1',
                'title': '+1 hour of sleep per night',
                'description': 'Estimated impact of sleeping 1 additional hour per night',
                'factor': 'Sleep Hours',
                'change_description': f'{sleep_orig} hrs -> {sleep_orig + 1.0} hrs/night',
                'original_value': sleep_orig,
                'modified_value': sleep_orig + 1.0,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'sleep_plus_1',
                'title': '+1 hour of sleep per night',
                'description': 'Sleep hours at maximum boundary',
                'factor': 'Sleep Hours',
                'change_description': 'Maximum boundary reached',
                'original_value': sleep_orig,
                'modified_value': sleep_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        tutor_orig = int(input_dict['Tutoring_Sessions'])
        if tutor_orig + 1 <= tutoring_max:
            mod_dict = dict(input_dict, Tutoring_Sessions=tutor_orig + 1)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'tutoring_plus_1',
                'title': '+1 tutoring session per month',
                'description': 'Estimated impact of attending 1 additional tutoring session each month',
                'factor': 'Tutoring Sessions',
                'change_description': f'{tutor_orig} -> {tutor_orig + 1} sessions',
                'original_value': tutor_orig,
                'modified_value': tutor_orig + 1,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'tutoring_plus_1',
                'title': '+1 tutoring session per month',
                'description': 'Tutoring sessions at maximum dataset boundary',
                'factor': 'Tutoring Sessions',
                'change_description': 'Maximum boundary reached',
                'original_value': tutor_orig,
                'modified_value': tutor_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        resource_map = {'Low': 'Medium', 'Medium': 'High', 'High': None}
        res_orig = str(input_dict['Access_to_Resources'])
        res_next = resource_map.get(res_orig)
        if res_next:
            mod_dict = dict(input_dict, Access_to_Resources=res_next)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'resources_upgrade',
                'title': f'Upgrade Resources: {res_orig} -> {res_next}',
                'description': f'Estimated impact of upgrading educational resource access to {res_next}',
                'factor': 'Access to Resources',
                'change_description': f'{res_orig} -> {res_next}',
                'original_value': res_orig,
                'modified_value': res_next,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'resources_upgrade',
                'title': 'Upgrade Resources',
                'description': 'Educational resources already at highest tier (High)',
                'factor': 'Access to Resources',
                'change_description': 'Maximum boundary reached',
                'original_value': res_orig,
                'modified_value': res_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        parental_map = {'Low': 'Medium', 'Medium': 'High', 'High': None}
        parent_orig = str(input_dict['Parental_Involvement'])
        parent_next = parental_map.get(parent_orig)
        if parent_next:
            mod_dict = dict(input_dict, Parental_Involvement=parent_next)
            mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
            diff = round(mod_score - predicted_score, 2)
            what_if_list.append({
                'scenario_id': 'parental_upgrade',
                'title': f'Upgrade Parental Involvement: {parent_orig} -> {parent_next}',
                'description': f'Estimated impact of increasing parental involvement level to {parent_next}',
                'factor': 'Parental Involvement',
                'change_description': f'{parent_orig} -> {parent_next}',
                'original_value': parent_orig,
                'modified_value': parent_next,
                'original_score': round(predicted_score, 2),
                'modified_score': round(mod_score, 2),
                'score_difference': diff,
                'is_applicable': True
            })
        else:
            what_if_list.append({
                'scenario_id': 'parental_upgrade',
                'title': 'Upgrade Parental Involvement',
                'description': 'Parental involvement already at highest tier (High)',
                'factor': 'Parental Involvement',
                'change_description': 'Maximum boundary reached',
                'original_value': parent_orig,
                'modified_value': parent_orig,
                'original_score': round(predicted_score, 2),
                'modified_score': round(predicted_score, 2),
                'score_difference': 0.0,
                'is_applicable': False
            })

        ec_orig = input_dict['Extracurricular_Activities']
        ec_target = 'Yes' if ec_orig == 'No' else 'No'
        mod_dict = dict(input_dict, Extracurricular_Activities=ec_target)
        mod_score = float(self.pipeline.predict(pd.DataFrame([mod_dict])[FEATURE_COLUMNS])[0])
        diff = round(mod_score - predicted_score, 2)
        what_if_list.append({
            'scenario_id': 'extracurricular_toggle',
            'title': f'Extracurricular: {ec_orig} -> {ec_target}',
            'description': f'Estimated impact of switching extracurricular participation to {ec_target}',
            'factor': 'Extracurricular Activities',
            'change_description': f'{ec_orig} -> {ec_target}',
            'original_value': ec_orig,
            'modified_value': ec_target,
            'original_score': round(predicted_score, 2),
            'modified_score': round(mod_score, 2),
            'score_difference': diff,
            'is_applicable': True
        })

        return {
            'predicted_score': round(predicted_score, 2),
            'rounded_score': int(round(predicted_score_clamped)),
            'classification': classification,
            'score_band': score_band,
            'baseline_intercept': round(intercept, 3),
            'contributions': contributions_list,
            'reconstructed_score': reconstructed_score,
            'what_if_analysis': what_if_list
        }

    def get_insights(self) -> Dict[str, Any]:
        if self.insights_cache is not None:
            return self.insights_cache

        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Model is not initialized.")

        df_clean, cleaning_stats = load_and_validate_data(self.data_path)

        feature_stats = {}
        for col in NUMERICAL_FEATURES + [TARGET_COLUMN]:
            feature_stats[col] = {
                'min': float(df_clean[col].min()),
                'max': float(df_clean[col].max()),
                'mean': round(float(df_clean[col].mean()), 2),
                'median': round(float(df_clean[col].median()), 2),
                'std': round(float(df_clean[col].std()), 2)
            }
        
        for cat_col in CATEGORICAL_FEATURES:
            counts = df_clean[cat_col].value_counts().to_dict()
            feature_stats[cat_col] = {str(k): int(v) for k, v in counts.items()}

        score_bins = [
            (50, 60, "50–59"),
            (60, 70, "60–69"),
            (70, 80, "70–79"),
            (80, 90, "80–89"),
            (90, 101, "90–100")
        ]
        distribution_list = []
        for low, high, label in score_bins:
            cnt = int(((df_clean[TARGET_COLUMN] >= low) & (df_clean[TARGET_COLUMN] < high)).sum())
            distribution_list.append({
                'bin_range': label,
                'min_val': float(low),
                'max_val': float(min(100, high)),
                'count': cnt
            })

        corr_cols = NUMERICAL_FEATURES + [TARGET_COLUMN]
        corr_matrix = df_clean[corr_cols].corr()
        correlation_list = []
        for c1 in corr_cols:
            for c2 in corr_cols:
                correlation_list.append({
                    'feature_x': c1,
                    'feature_y': c2,
                    'correlation': round(float(corr_matrix.loc[c1, c2]), 4)
                })

        bivariate = {}
        study_grouped = df_clean.groupby('Hours_Studied')[TARGET_COLUMN].mean().reset_index()
        bivariate['hours_vs_score'] = [
            {'x': float(r['Hours_Studied']), 'y': round(float(r[TARGET_COLUMN]), 2)}
            for _, r in study_grouped.iterrows()
        ]

        att_grouped = df_clean.groupby('Attendance')[TARGET_COLUMN].mean().reset_index()
        bivariate['attendance_vs_score'] = [
            {'x': float(r['Attendance']), 'y': round(float(r[TARGET_COLUMN]), 2)}
            for _, r in att_grouped.iterrows()
        ]

        prev_grouped = df_clean.groupby('Previous_Scores')[TARGET_COLUMN].mean().reset_index()
        bivariate['previous_vs_score'] = [
            {'x': float(r['Previous_Scores']), 'y': round(float(r[TARGET_COLUMN]), 2)}
            for _, r in prev_grouped.iterrows()
        ]

        sleep_grouped = df_clean.groupby('Sleep_Hours')[TARGET_COLUMN].mean().reset_index()
        bivariate['sleep_vs_score'] = [
            {'x': float(r['Sleep_Hours']), 'y': round(float(r[TARGET_COLUMN]), 2)}
            for _, r in sleep_grouped.iterrows()
        ]

        tutor_grouped = df_clean.groupby('Tutoring_Sessions')[TARGET_COLUMN].mean().reset_index()
        bivariate['tutoring_vs_score'] = [
            {'x': float(r['Tutoring_Sessions']), 'y': round(float(r[TARGET_COLUMN]), 2)}
            for _, r in tutor_grouped.iterrows()
        ]

        reg_coefs = self.metadata['coefficients']
        reg_coef_items = [
            {
                'feature': 'Attendance',
                'display_name': 'Attendance Percentage',
                'coefficient': round(reg_coefs['Attendance'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Hours_Studied',
                'display_name': 'Study Hours per Week',
                'coefficient': round(reg_coefs['Hours_Studied'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Previous_Scores',
                'display_name': 'Previous Examination Score',
                'coefficient': round(reg_coefs['Previous_Scores'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Tutoring_Sessions',
                'display_name': 'Tutoring Sessions per Month',
                'coefficient': round(reg_coefs['Tutoring_Sessions'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Access_to_Resources_High',
                'display_name': 'Access to Resources (High vs Low)',
                'coefficient': round(reg_coefs['Access_to_Resources_High'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Parental_Involvement_High',
                'display_name': 'Parental Involvement (High vs Low)',
                'coefficient': round(reg_coefs['Parental_Involvement_High'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Extracurricular_Activities_Yes',
                'display_name': 'Extracurricular Participation (Yes vs No)',
                'coefficient': round(reg_coefs['Extracurricular_Activities_Yes'], 4),
                'impact_direction': 'Positive'
            },
            {
                'feature': 'Sleep_Hours',
                'display_name': 'Sleep Hours per Night',
                'coefficient': round(reg_coefs['Sleep_Hours'], 4),
                'impact_direction': 'Negative' if reg_coefs['Sleep_Hours'] < 0 else 'Positive'
            }
        ]

        limitations = [
            "Predictions depend on the statistical patterns present in the Student Performance Factors training dataset.",
            "Linear Regression assumes a linear additive relationship across transformed input variables.",
            "Coefficients indicate statistical associations within this dataset and do not independently establish causal mechanisms.",
            "Individual student performance can deviate from model estimates due to unobserved cognitive, emotional, and institutional factors.",
            "This application is intended for academic exploration and analytical demonstration, not high-stakes student assessment."
        ]

        risk_meta = None
        try:
            risk_meta = risk_predictor_instance.get_metadata()
        except Exception:
            risk_meta = None

        self.insights_cache = {
            'dataset_overview': {
                'total_records': cleaning_stats['initial_records'],
                'cleaned_records': cleaning_stats['cleaned_records'],
                'removed_records': cleaning_stats['removed_records'],
                'duplicate_records': cleaning_stats['full_duplicates'],
                'selected_features_count': len(FEATURE_COLUMNS),
                'target_variable': TARGET_COLUMN,
                'missing_values_handled': sum(cleaning_stats['missing_values'].values()),
                'training_samples': self.metadata.get('training_samples', 5284),
                'testing_samples': self.metadata.get('testing_samples', 1322)
            },
            'feature_statistics': feature_stats,
            'score_distribution': distribution_list,
            'correlation_matrix': correlation_list,
            'bivariate_relationships': bivariate,
            'model_performance': self.metadata['evaluation_metrics'],
            'model_comparison': self.metadata.get('model_comparison'),
            'high_score_analysis': self.metadata.get('high_score_analysis'),
            'regression_coefficients': reg_coef_items,
            'model_limitations': limitations,
            'academic_risk_analysis': risk_meta
        }
        return self.insights_cache

predictor_instance = Predictor()

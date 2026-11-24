import os
import json
import joblib
import pandas as pd
from typing import Dict, Any, List
from backend.risk_model.preprocess import (
    load_and_validate_risk_data,
    RISK_FEATURE_COLUMNS,
    STUDYTIME_MAPPING,
    FAILURES_MAPPING
)

class RiskPredictor:
    def __init__(self):
        self.base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.models_dir = os.path.join(self.base_dir, 'backend', 'risk_model', 'models')
        self.data_path = os.path.join(self.base_dir, 'data', 'student-mat.csv')
        self.model_path = os.path.join(self.models_dir, 'academic_risk_model.pkl')
        self.metadata_path = os.path.join(self.models_dir, 'risk_metadata.json')
        self.pipeline = None
        self.metadata = None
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
            raise RuntimeError("Risk model artifacts are not loaded.")
        return dict(self.metadata)

    def sample_random_profile(self) -> Dict[str, Any]:
        df_clean, _ = load_and_validate_risk_data(self.data_path)
        row = df_clean[RISK_FEATURE_COLUMNS].sample(n=1, random_state=None).iloc[0]
        return {
            'age': int(row['age']),
            'studytime': int(row['studytime']),
            'failures': int(row['failures']),
            'absences': int(row['absences']),
            'schoolsup': str(row['schoolsup']),
            'famsup': str(row['famsup']),
            'paid': str(row['paid']),
            'activities': str(row['activities']),
            'higher': str(row['higher']),
            'internet': str(row['internet'])
        }

    def generate_recommendations(self, input_dict: Dict[str, Any]) -> List[Dict[str, str]]:
        actions = []
        failures = int(input_dict['failures'])
        absences = int(input_dict['absences'])
        studytime = int(input_dict['studytime'])
        schoolsup = str(input_dict['schoolsup']).lower()
        famsup = str(input_dict['famsup']).lower()
        paid = str(input_dict['paid']).lower()
        higher = str(input_dict['higher']).lower()
        internet = str(input_dict['internet']).lower()

        if failures > 0:
            actions.append({
                'title': 'Foundational Subject Tutoring',
                'description': f'Student has {FAILURES_MAPPING.get(failures, str(failures))} past class failures. Organize targeted mathematics tutoring to remediate foundational gaps before upcoming assessments.'
            })

        if absences >= 10:
            actions.append({
                'title': 'Attendance Follow-up & Catch-Up Plan',
                'description': f'Absence count is elevated ({absences} days). Establish a structured attendance check-in schedule and faculty support sessions to review missed topics.'
            })

        if studytime == 1:
            actions.append({
                'title': 'Manageable Weekly Study Schedule',
                'description': 'Independent study is currently under 2 hours per week. Structure dedicated 30-to-45-minute daily study blocks to reach at least 2–5 hours weekly.'
            })

        if schoolsup == 'no':
            actions.append({
                'title': 'Connect with School Academic Support',
                'description': 'Consult with the student’s mathematics instructor to explore school-provided remedial workshops, guided study groups, or office-hour clinics.'
            })

        if famsup == 'no':
            actions.append({
                'title': 'Institutional Mentorship & Study Partners',
                'description': 'Where family educational assistance is limited, pair the student with an upper-grade academic mentor or a collaborative peer study group.'
            })

        if paid == 'no':
            actions.append({
                'title': 'Accessible Open Educational Resources',
                'description': 'Recommend accessible free resources, practice problem banks, and school library review texts rather than assuming paid tutoring is necessary.'
            })

        if higher == 'no':
            actions.append({
                'title': 'Educational Pathway Mentoring',
                'description': 'Provide vocational and academic pathway mentoring to help the student understand how foundational mathematics competencies unlock career opportunities.'
            })

        if internet == 'no':
            actions.append({
                'title': 'School Digital Access Facilitation',
                'description': 'Ensure the student has access to campus computer labs, library internet stations, and offline physical study materials.'
            })

        if len(actions) == 0:
            actions.append({
                'title': 'Maintain Current Academic Commitments',
                'description': 'The student demonstrates consistent attendance, positive study habits, and adequate support systems. Encourage regular review to sustain academic progress.'
            })

        return actions

    def predict(self, input_dict: Dict[str, Any]) -> Dict[str, Any]:
        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Risk model is not loaded.")

        input_df = pd.DataFrame([input_dict])[RISK_FEATURE_COLUMNS]
        probs = self.pipeline.predict_proba(input_df)[0]
        risk_probability = float(probs[1])

        threshold = float(self.metadata.get('decision_threshold', 0.45))
        is_at_risk = bool(risk_probability >= threshold)

        if is_at_risk:
            predicted_class = 'At Risk'
            result_headline = 'Academic Support Recommended'
            risk_level = 'Elevated Risk'
            result_explanation = "The student's profile resembles patterns associated with students who did not achieve passing grades (G3 < 10) in the UCI Mathematics dataset. Proactive academic support is recommended."
        else:
            predicted_class = 'Likely to Pass'
            result_headline = 'Lower Predicted Academic Risk'
            risk_level = 'Low Risk'
            result_explanation = "The student's profile aligns with historical patterns of passing students (G3 >= 10). This screening is an empirical estimate and does not guarantee passing."

        disclaimer = "This is an educational screening estimate, not a definitive academic judgment. Teachers and students should review the underlying circumstances before making decisions."
        actions = self.generate_recommendations(input_dict)

        return {
            'predicted_class': predicted_class,
            'is_at_risk': is_at_risk,
            'risk_probability': round(risk_probability, 4),
            'risk_score_percentage': round(risk_probability * 100, 1),
            'decision_threshold': threshold,
            'result_headline': result_headline,
            'risk_level': risk_level,
            'result_explanation': result_explanation,
            'disclaimer': disclaimer,
            'recommended_actions': actions,
            'input_summary': input_dict
        }

risk_predictor_instance = RiskPredictor()

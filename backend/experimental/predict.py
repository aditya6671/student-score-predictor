import os
import joblib
import pandas as pd
from backend.experimental.data_loader import get_project_root, build_and_save_merged_dataset
from backend.experimental.preprocessing import EXPERIMENTAL_FEATURES, validate_feature_columns
from backend.experimental.metadata import load_experimental_metadata

class ExperimentalPredictor:
    def __init__(self):
        self.base_dir = get_project_root()
        self.model_path = os.path.join(
            self.base_dir,
            'backend',
            'experimental',
            'models',
            'experimental_linear_model.pkl'
        )
        self.merged_data_path = os.path.join(
            self.base_dir,
            'data',
            'processed',
            'student_scores_experimental_merged.csv'
        )
        self.pipeline = None
        self.metadata = None
        self.load_model()

    def load_model(self):
        loaded_meta = load_experimental_metadata()
        if os.path.exists(self.model_path) and loaded_meta is not None:
            self.pipeline = joblib.load(self.model_path)
            self.metadata = loaded_meta
            return True
        return False

    def is_ready(self):
        return self.pipeline is not None and self.metadata is not None

    def get_metadata(self):
        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Experimental model artifacts are not loaded.")
        result = dict(self.metadata)
        result['model_ready'] = True
        return result

    def sample_random_profile(self):
        if os.path.exists(self.merged_data_path):
            df_merged = pd.read_csv(self.merged_data_path)
        else:
            df_merged, _, _ = build_and_save_merged_dataset(self.merged_data_path)

        row = df_merged[EXPERIMENTAL_FEATURES].sample(n=1, random_state=None).iloc[0]
        return {
            'Previous_Scores': round(float(row['Previous_Scores']), 1),
            'Attendance': round(float(row['Attendance']), 1),
            'Hours_Studied': round(float(row['Hours_Studied']), 1),
            'has_tutoring': int(row['has_tutoring'])
        }

    def predict(self, input_dict):
        if not self.is_ready():
            self.load_model()
        if not self.is_ready():
            raise RuntimeError("Experimental model is not initialized.")

        clean_payload = {
            'Previous_Scores': float(input_dict['Previous_Scores']),
            'Attendance': float(input_dict['Attendance']),
            'Hours_Studied': float(input_dict['Hours_Studied']),
            'has_tutoring': int(bool(input_dict['has_tutoring']))
        }

        input_df = validate_feature_columns(pd.DataFrame([clean_payload]), EXPERIMENTAL_FEATURES)
        raw_score = float(self.pipeline.predict(input_df)[0])
        clipped_score = max(0.0, min(100.0, raw_score))
        was_clipped = bool(raw_score < 0.0 or raw_score > 100.0)

        return {
            'predicted_score': round(clipped_score, 2),
            'raw_predicted_score': round(raw_score, 2),
            'was_clipped': was_clipped,
            'model': self.metadata.get('model_name', 'Synthetic-Augmented 4-Feature Linear Regression'),
            'model_version': self.metadata.get('model_version', '1.0'),
            'experimental': True,
            'features_used': list(EXPERIMENTAL_FEATURES),
            'disclaimer': 'This experimental predictor uses harmonized synthetic datasets. Its results are not independently validated on real-world student records and should not be treated as guaranteed examination outcomes.'
        }

experimental_predictor_instance = ExperimentalPredictor()

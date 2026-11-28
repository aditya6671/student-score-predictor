from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression

EXPERIMENTAL_FEATURES = [
    'Previous_Scores',
    'Attendance',
    'Hours_Studied',
    'has_tutoring'
]

EXPERIMENTAL_NUMERIC_FEATURES = [
    'Previous_Scores',
    'Attendance',
    'Hours_Studied'
]

EXPERIMENTAL_BINARY_FEATURES = [
    'has_tutoring'
]

ABLATION_THREE_FEATURES = [
    'Previous_Scores',
    'Attendance',
    'Hours_Studied'
]

EXPERIMENTAL_TARGET = 'Exam_Score'

FORBIDDEN_METADATA_COLUMNS = [
    'record_id',
    'data_source',
    'split_role',
    'Exam_Score',
    'student_id'
]

def validate_feature_columns(df, expected_features):
    missing = [col for col in expected_features if col not in df.columns]
    if missing:
        raise ValueError(f"Missing required model input columns: {missing}")
    leaked = [col for col in expected_features if col in FORBIDDEN_METADATA_COLUMNS]
    if leaked:
        raise ValueError(f"Forbidden metadata or target column detected in features: {leaked}")
    return df[expected_features].copy()

def build_experimental_pipeline(features=None):
    if features is None:
        features = EXPERIMENTAL_FEATURES

    numeric_cols = [c for c in features if c in EXPERIMENTAL_NUMERIC_FEATURES]
    binary_cols = [c for c in features if c in EXPERIMENTAL_BINARY_FEATURES]

    transformers = [('numeric', StandardScaler(), numeric_cols)]
    if binary_cols:
        transformers.append(('binary', 'passthrough', binary_cols))

    preprocessor = ColumnTransformer(
        transformers=transformers,
        remainder='drop'
    )

    return Pipeline([
        ('preprocessor', preprocessor),
        ('model', LinearRegression())
    ])

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer

NUMERICAL_FEATURES = [
    'Hours_Studied',
    'Attendance',
    'Previous_Scores',
    'Sleep_Hours',
    'Tutoring_Sessions'
]

CATEGORICAL_FEATURES = [
    'Extracurricular_Activities',
    'Access_to_Resources',
    'Parental_Involvement'
]

FEATURE_COLUMNS = NUMERICAL_FEATURES + CATEGORICAL_FEATURES
TARGET_COLUMN = 'Exam_Score'

CATEGORICAL_CATEGORIES = [
    ['No', 'Yes'],
    ['Low', 'Medium', 'High'],
    ['Low', 'Medium', 'High']
]

BASELINE_NUMERICAL_FEATURES = [
    'Hours_Studied',
    'Attendance',
    'Previous_Scores',
    'Sleep_Hours'
]

BASELINE_CATEGORICAL_FEATURES = [
    'Extracurricular_Activities'
]

BASELINE_FEATURE_COLUMNS = BASELINE_NUMERICAL_FEATURES + BASELINE_CATEGORICAL_FEATURES

def load_and_validate_data(csv_path):
    df_raw = pd.read_csv(csv_path)
    initial_record_count = int(len(df_raw))
    missing_counts = {col: int(df_raw[col].isnull().sum()) for col in FEATURE_COLUMNS + [TARGET_COLUMN]}
    full_duplicates = int(df_raw.duplicated().sum())

    clean_mask = (
        (df_raw[TARGET_COLUMN] >= 0) &
        (df_raw[TARGET_COLUMN] <= 100) &
        (df_raw['Hours_Studied'] >= 0) &
        (df_raw['Attendance'] >= 0) &
        (df_raw['Attendance'] <= 100) &
        (df_raw['Previous_Scores'] >= 0) &
        (df_raw['Previous_Scores'] <= 100) &
        (df_raw['Sleep_Hours'] > 0) &
        (df_raw['Tutoring_Sessions'] >= 0) &
        (df_raw['Extracurricular_Activities'].isin(['Yes', 'No'])) &
        (df_raw['Access_to_Resources'].isin(['Low', 'Medium', 'High'])) &
        (df_raw['Parental_Involvement'].isin(['Low', 'Medium', 'High']))
    )
    df_clean = df_raw[clean_mask].copy()
    cleaned_record_count = int(len(df_clean))
    removed_records = initial_record_count - cleaned_record_count

    stats = {
        'initial_records': initial_record_count,
        'cleaned_records': cleaned_record_count,
        'removed_records': removed_records,
        'full_duplicates': full_duplicates,
        'missing_values': missing_counts
    }
    return df_clean, stats

def prepare_features_and_target(df, features=None):
    if features is None:
        features = FEATURE_COLUMNS
    X = df[features].copy()
    y = df[TARGET_COLUMN].copy()
    return X, y

def split_dataset(X, y, test_size=0.2, random_state=42):
    return train_test_split(X, y, test_size=test_size, random_state=random_state)

def build_preprocessor():
    return ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), NUMERICAL_FEATURES),
            (
                'cat',
                OneHotEncoder(
                    categories=CATEGORICAL_CATEGORIES,
                    drop='first',
                    sparse_output=False,
                    handle_unknown='ignore'
                ),
                CATEGORICAL_FEATURES
            )
        ]
    )

def build_baseline_preprocessor():
    return ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), BASELINE_NUMERICAL_FEATURES),
            (
                'cat',
                OneHotEncoder(
                    categories=[['No', 'Yes']],
                    drop='first',
                    sparse_output=False,
                    handle_unknown='ignore'
                ),
                BASELINE_CATEGORICAL_FEATURES
            )
        ]
    )

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer

RISK_NUMERICAL_FEATURES = ['age', 'studytime', 'failures', 'absences']
RISK_CATEGORICAL_FEATURES = ['schoolsup', 'famsup', 'paid', 'activities', 'higher', 'internet']
RISK_FEATURE_COLUMNS = RISK_NUMERICAL_FEATURES + RISK_CATEGORICAL_FEATURES
RISK_TARGET_COLUMN = 'at_risk'

STUDYTIME_MAPPING = {
    1: '< 2 hrs/week',
    2: '2–5 hrs/week',
    3: '5–10 hrs/week',
    4: '> 10 hrs/week'
}

FAILURES_MAPPING = {
    0: 'None (0)',
    1: 'One (1)',
    2: 'Two (2)',
    3: 'Three or more (3)'
}

def load_and_validate_risk_data(csv_path):
    df_raw = pd.read_csv(csv_path, sep=';')
    initial_records = int(len(df_raw))

    df_clean = df_raw.copy()
    df_clean['at_risk'] = (df_clean['G3'] < 10).astype(int)

    valid_mask = (
        (df_clean['age'] >= 15) & (df_clean['age'] <= 22) &
        (df_clean['studytime'].isin([1, 2, 3, 4])) &
        (df_clean['failures'].isin([0, 1, 2, 3])) &
        (df_clean['absences'] >= 0) &
        (df_clean['schoolsup'].isin(['no', 'yes'])) &
        (df_clean['famsup'].isin(['no', 'yes'])) &
        (df_clean['paid'].isin(['no', 'yes'])) &
        (df_clean['activities'].isin(['no', 'yes'])) &
        (df_clean['higher'].isin(['no', 'yes'])) &
        (df_clean['internet'].isin(['no', 'yes'])) &
        (df_clean['G3'] >= 0) & (df_clean['G3'] <= 20)
    )
    df_clean = df_clean[valid_mask].copy()
    cleaned_records = int(len(df_clean))

    stats = {
        'initial_records': initial_records,
        'cleaned_records': cleaned_records,
        'removed_records': initial_records - cleaned_records,
        'at_risk_count': int((df_clean['at_risk'] == 1).sum()),
        'pass_count': int((df_clean['at_risk'] == 0).sum()),
        'at_risk_prevalence': round(float((df_clean['at_risk'] == 1).mean()), 4)
    }
    return df_clean, stats

def prepare_risk_features_and_target(df):
    X = df[RISK_FEATURE_COLUMNS].copy()
    y = df[RISK_TARGET_COLUMN].copy()
    return X, y

def split_risk_dataset(X, y, test_size=0.2, random_state=42):
    return train_test_split(X, y, test_size=test_size, random_state=random_state, stratify=y)

def build_risk_preprocessor():
    return ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), RISK_NUMERICAL_FEATURES),
            (
                'cat',
                OneHotEncoder(
                    categories=[['no', 'yes']] * len(RISK_CATEGORICAL_FEATURES),
                    drop='first',
                    sparse_output=False,
                    handle_unknown='ignore'
                ),
                RISK_CATEGORICAL_FEATURES
            )
        ]
    )

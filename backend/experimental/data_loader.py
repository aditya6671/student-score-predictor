import os
import pandas as pd
from sklearn.model_selection import train_test_split
from backend.ml.preprocess import load_and_validate_data

KAGGLE_SOURCE_LABEL = 'kaggle_student_performance_factors_synthetic'
SQ_SOURCE_LABEL = 'statistics_quest_synthetic'

MERGED_COLUMNS = [
    'record_id',
    'data_source',
    'Previous_Scores',
    'Attendance',
    'Hours_Studied',
    'has_tutoring',
    'Exam_Score',
    'split_role'
]

def get_project_root():
    return os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def load_original_kaggle_harmonized(kaggle_csv_path=None):
    if kaggle_csv_path is None:
        kaggle_csv_path = os.path.join(get_project_root(), 'data', 'StudentPerformanceFactors.csv')
    df_clean, cleaning_stats = load_and_validate_data(kaggle_csv_path)
    n = len(df_clean)

    harmonized = pd.DataFrame({
        'record_id': [f'KAG_{i:05d}' for i in range(1, n + 1)],
        'data_source': KAGGLE_SOURCE_LABEL,
        'Previous_Scores': df_clean['Previous_Scores'].astype(float).values,
        'Attendance': df_clean['Attendance'].astype(float).values,
        'Hours_Studied': df_clean['Hours_Studied'].astype(float).values,
        'has_tutoring': (df_clean['Tutoring_Sessions'].astype(int).values > 0).astype(int),
        'Exam_Score': df_clean['Exam_Score'].astype(float).values
    }, index=df_clean.index)

    idx_train, idx_test = train_test_split(df_clean.index, test_size=0.2, random_state=42)
    harmonized['split_role'] = 'train'
    harmonized.loc[idx_test, 'split_role'] = 'test'

    return harmonized[MERGED_COLUMNS].copy(), cleaning_stats

def load_statistics_quest_harmonized(sq_csv_path=None):
    if sq_csv_path is None:
        sq_csv_path = os.path.join(get_project_root(), 'data', 'raw', 'statistics_quest_student_scores.csv')
    df_raw = pd.read_csv(sq_csv_path)
    initial_count = int(len(df_raw))
    missing_counts = {col: int(df_raw[col].isnull().sum()) for col in df_raw.columns}
    full_duplicates = int(df_raw.duplicated().sum())
    dup_ids = int(df_raw['student_id'].duplicated().sum())

    valid_mask = (
        (df_raw['exam_score'] >= 0) &
        (df_raw['exam_score'] <= 100) &
        (df_raw['prior_score'] >= 0) &
        (df_raw['prior_score'] <= 100) &
        (df_raw['attendance_pct'] >= 0) &
        (df_raw['attendance_pct'] <= 100) &
        (df_raw['study_hours_week'] >= 0) &
        (df_raw['tutoring'].isin([True, False]))
    )
    df_valid = df_raw[valid_mask].copy().reset_index(drop=True)

    tutoring_binary = df_valid['tutoring'].astype(bool).astype(int).values

    harmonized = pd.DataFrame({
        'record_id': [f'SQ_{sid}' for sid in df_valid['student_id'].astype(str).values],
        'data_source': SQ_SOURCE_LABEL,
        'Previous_Scores': df_valid['prior_score'].astype(float).values,
        'Attendance': df_valid['attendance_pct'].astype(float).values,
        'Hours_Studied': df_valid['study_hours_week'].astype(float).values,
        'has_tutoring': tutoring_binary,
        'Exam_Score': df_valid['exam_score'].astype(float).values
    })

    low_score_flag = (harmonized['Exam_Score'] < 55).astype(int)
    idx_train, idx_test = train_test_split(
        harmonized.index,
        test_size=0.2,
        random_state=42,
        stratify=low_score_flag
    )
    harmonized['split_role'] = 'train'
    harmonized.loc[idx_test, 'split_role'] = 'test'

    sq_stats = {
        'initial_records': initial_count,
        'cleaned_records': int(len(df_valid)),
        'removed_records': initial_count - int(len(df_valid)),
        'full_duplicates': full_duplicates,
        'duplicate_student_ids': dup_ids,
        'missing_values': missing_counts,
        'below_55_count': int((harmonized['Exam_Score'] < 55).sum()),
        'below_50_count': int((harmonized['Exam_Score'] < 50).sum()),
        'raw_stats': {
            'prior_score_mean': round(float(df_valid['prior_score'].mean()), 3),
            'prior_score_std': round(float(df_valid['prior_score'].std()), 3),
            'study_hours_mean': round(float(df_valid['study_hours_week'].mean()), 3),
            'study_hours_std': round(float(df_valid['study_hours_week'].std()), 3),
            'attendance_mean': round(float(df_valid['attendance_pct'].mean()), 3),
            'attendance_std': round(float(df_valid['attendance_pct'].std()), 3),
            'exam_score_min': float(df_valid['exam_score'].min()),
            'exam_score_max': float(df_valid['exam_score'].max()),
            'exam_score_mean': round(float(df_valid['exam_score'].mean()), 3),
            'exam_score_std': round(float(df_valid['exam_score'].std()), 3)
        }
    }
    return harmonized[MERGED_COLUMNS].copy(), sq_stats

def sample_sq_training_subset(df_sq_train, n_samples=100, random_state=42):
    strat_labels = (df_sq_train['Exam_Score'] < 55).astype(int)
    sampled, _ = train_test_split(
        df_sq_train,
        train_size=n_samples,
        random_state=random_state,
        stratify=strat_labels
    )
    return sampled.sort_index().copy()

def build_and_save_merged_dataset(output_path=None):
    if output_path is None:
        output_path = os.path.join(get_project_root(), 'data', 'processed', 'student_scores_experimental_merged.csv')
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    df_kag, kag_stats = load_original_kaggle_harmonized()
    df_sq, sq_stats = load_statistics_quest_harmonized()

    df_merged = pd.concat([df_kag, df_sq], ignore_index=True)
    df_merged.to_csv(output_path, index=False)

    return df_merged, kag_stats, sq_stats

def load_merged_splits():
    merged_path = os.path.join(get_project_root(), 'data', 'processed', 'student_scores_experimental_merged.csv')
    if os.path.exists(merged_path):
        df_merged = pd.read_csv(merged_path)
    else:
        df_merged, _, _ = build_and_save_merged_dataset(merged_path)

    kag_train = df_merged[(df_merged['data_source'] == KAGGLE_SOURCE_LABEL) & (df_merged['split_role'] == 'train')].copy()
    kag_test = df_merged[(df_merged['data_source'] == KAGGLE_SOURCE_LABEL) & (df_merged['split_role'] == 'test')].copy()
    sq_train = df_merged[(df_merged['data_source'] == SQ_SOURCE_LABEL) & (df_merged['split_role'] == 'train')].copy()
    sq_test = df_merged[(df_merged['data_source'] == SQ_SOURCE_LABEL) & (df_merged['split_role'] == 'test')].copy()
    return df_merged, kag_train, kag_test, sq_train, sq_test

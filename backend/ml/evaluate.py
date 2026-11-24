import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_val_score

def evaluate_model(model, X_test, y_test):
    y_pred = model.predict(X_test)
    mae = float(mean_absolute_error(y_test, y_pred))
    mse = float(mean_squared_error(y_test, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_test, y_pred))
    return {
        'mae': round(mae, 4),
        'mse': round(mse, 4),
        'rmse': round(rmse, 4),
        'r2_score': round(r2, 4)
    }

def detailed_evaluation(model, X_train, y_train, X_test, y_test, X_all, y_all):
    base_metrics = evaluate_model(model, X_test, y_test)
    
    cv = KFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring='r2')
    cv_r2_mean = float(cv_scores.mean())
    cv_r2_std = float(cv_scores.std())

    test_preds = model.predict(X_test)
    all_preds = model.predict(X_all)

    actual_arr = np.array(y_all, dtype=float)
    preds_arr = np.array(all_preds, dtype=float)

    return {
        'mae': base_metrics['mae'],
        'mse': base_metrics['mse'],
        'rmse': base_metrics['rmse'],
        'r2_score': base_metrics['r2_score'],
        'training_samples': int(len(X_train)),
        'testing_samples': int(len(X_test)),
        'cv_r2_mean': round(cv_r2_mean, 4),
        'cv_r2_std': round(cv_r2_std, 4),
        'prediction_distribution': {
            'min': round(float(np.min(preds_arr)), 2),
            'max': round(float(np.max(preds_arr)), 2),
            'mean': round(float(np.mean(preds_arr)), 2),
            'median': round(float(np.median(preds_arr)), 2),
            'std': round(float(np.std(preds_arr)), 2),
            'count_gt_75': int((preds_arr > 75).sum()),
            'count_gt_80': int((preds_arr > 80).sum()),
            'count_gt_85': int((preds_arr > 85).sum()),
            'count_gt_90': int((preds_arr > 90).sum())
        },
        'actual_distribution': {
            'min': round(float(np.min(actual_arr)), 2),
            'max': round(float(np.max(actual_arr)), 2),
            'mean': round(float(np.mean(actual_arr)), 2),
            'median': round(float(np.median(actual_arr)), 2),
            'std': round(float(np.std(actual_arr)), 2),
            'count_gt_75': int((actual_arr > 75).sum()),
            'count_gt_80': int((actual_arr > 80).sum()),
            'count_gt_85': int((actual_arr > 85).sum()),
            'count_gt_90': int((actual_arr > 90).sum())
        }
    }

import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from backend.experimental.preprocessing import validate_feature_columns, EXPERIMENTAL_TARGET

SCORE_BANDS = [
    ('below_55', 'Below 55', None, 55.0),
    ('55_to_64', '55-64', 55.0, 65.0),
    ('65_to_74', '65-74', 65.0, 75.0),
    ('75_to_84', '75-84', 75.0, 85.0),
    ('85_to_100', '85-100', 85.0, 100.0001)
]

def compute_regression_metrics(y_true, y_pred):
    y_true_arr = np.asarray(y_true, dtype=float)
    y_pred_arr = np.asarray(y_pred, dtype=float)

    mae = float(mean_absolute_error(y_true_arr, y_pred_arr))
    mse = float(mean_squared_error(y_true_arr, y_pred_arr))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_true_arr, y_pred_arr))

    return {
        'count': int(len(y_true_arr)),
        'mae': round(mae, 4),
        'mse': round(mse, 4),
        'rmse': round(rmse, 4),
        'r2_score': round(r2, 4),
        'actual_min': round(float(np.min(y_true_arr)), 2),
        'actual_max': round(float(np.max(y_true_arr)), 2),
        'actual_mean': round(float(np.mean(y_true_arr)), 2),
        'predicted_min': round(float(np.min(y_pred_arr)), 2),
        'predicted_max': round(float(np.max(y_pred_arr)), 2),
        'predicted_mean': round(float(np.mean(y_pred_arr)), 2)
    }

def evaluate_score_bands(y_true, y_pred):
    y_true_arr = np.asarray(y_true, dtype=float)
    y_pred_arr = np.asarray(y_pred, dtype=float)
    results = {}

    for band_key, band_label, low, high in SCORE_BANDS:
        if low is None:
            mask = y_true_arr < high
        else:
            mask = (y_true_arr >= low) & (y_true_arr < high)

        cnt = int(mask.sum())
        if cnt == 0:
            results[band_key] = {
                'label': band_label,
                'count': 0,
                'mae': None,
                'rmse': None,
                'mean_error': None,
                'reliable': False,
                'note': 'No observations available in this score range'
            }
        else:
            yt = y_true_arr[mask]
            yp = y_pred_arr[mask]
            mae_val = float(mean_absolute_error(yt, yp))
            rmse_val = float(np.sqrt(mean_squared_error(yt, yp)))
            mean_err = float(np.mean(yp - yt))
            results[band_key] = {
                'label': band_label,
                'count': cnt,
                'mae': round(mae_val, 4),
                'rmse': round(rmse_val, 4),
                'mean_error': round(mean_err, 4),
                'reliable': bool(cnt >= 5),
                'note': 'Sufficient sample count' if cnt >= 5 else 'Small sample size; interpret cautiously'
            }

    return results

def compute_residual_diagnostics(y_true, y_pred):
    y_true_arr = np.asarray(y_true, dtype=float)
    y_pred_arr = np.asarray(y_pred, dtype=float)
    errors = y_pred_arr - y_true_arr
    abs_errors = np.abs(errors)

    return {
        'mean_prediction_error': round(float(np.mean(errors)), 4),
        'residual_std': round(float(np.std(errors)), 4),
        'error_min': round(float(np.min(errors)), 2),
        'error_p25': round(float(np.percentile(errors, 25)), 2),
        'error_median': round(float(np.median(errors)), 2),
        'error_p75': round(float(np.percentile(errors, 75)), 2),
        'error_max': round(float(np.max(errors)), 2),
        'abs_error_p90': round(float(np.percentile(abs_errors, 90)), 2),
        'abs_error_p95': round(float(np.percentile(abs_errors, 95)), 2)
    }

def evaluate_on_source(model, df_eval, features):
    X_eval = validate_feature_columns(df_eval, features)
    y_eval = df_eval[EXPERIMENTAL_TARGET].values
    y_pred = model.predict(X_eval)

    return {
        'metrics': compute_regression_metrics(y_eval, y_pred),
        'score_bands': evaluate_score_bands(y_eval, y_pred),
        'diagnostics': compute_residual_diagnostics(y_eval, y_pred)
    }

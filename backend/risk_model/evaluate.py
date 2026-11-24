import numpy as np
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    balanced_accuracy_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    brier_score_loss
)
from sklearn.model_selection import StratifiedKFold, cross_val_predict

def evaluate_risk_classifier(model, X_test, y_test, threshold=0.45):
    probs = model.predict_proba(X_test)[:, 1]
    preds = (probs >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(y_test, preds).ravel()

    precision = float(precision_score(y_test, preds, zero_division=0))
    recall = float(recall_score(y_test, preds, zero_division=0))
    f1 = float(f1_score(y_test, preds, zero_division=0))
    bal_acc = float(balanced_accuracy_score(y_test, preds))
    roc_auc = float(roc_auc_score(y_test, probs))
    pr_auc = float(average_precision_score(y_test, probs))
    brier = float(brier_score_loss(y_test, probs))

    return {
        'threshold': round(threshold, 2),
        'precision_at_risk': round(precision, 4),
        'recall_at_risk': round(recall, 4),
        'f1_score': round(f1, 4),
        'balanced_accuracy': round(bal_acc, 4),
        'roc_auc': round(roc_auc, 4),
        'pr_auc': round(pr_auc, 4),
        'brier_score': round(brier, 4),
        'actual_at_risk_count': int((y_test == 1).sum()),
        'actual_pass_count': int((y_test == 0).sum()),
        'true_positives': int(tp),
        'false_positives': int(fp),
        'true_negatives': int(tn),
        'false_negatives': int(fn),
        'confusion_matrix': {
            'true_negatives': int(tn),
            'false_positives': int(fp),
            'false_negatives': int(fn),
            'true_positives': int(tp)
        }
    }

def cross_validate_risk_model(model, X_train, y_train, threshold=0.45):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    probs = cross_val_predict(model, X_train, y_train, cv=cv, method='predict_proba')[:, 1]
    preds = (probs >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(y_train, preds).ravel()

    return {
        'cv_roc_auc': round(float(roc_auc_score(y_train, probs)), 4),
        'cv_pr_auc': round(float(average_precision_score(y_train, probs)), 4),
        'cv_f1': round(float(f1_score(y_train, preds, zero_division=0)), 4),
        'cv_balanced_accuracy': round(float(balanced_accuracy_score(y_train, preds)), 4),
        'cv_precision': round(float(precision_score(y_train, preds, zero_division=0)), 4),
        'cv_recall': round(float(recall_score(y_train, preds, zero_division=0)), 4)
    }

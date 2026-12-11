# **𝙎̲𝙘̲𝙤̲𝙧̲𝙚̲𝙋̲𝙧̲𝙚̲𝙙̲𝙞̲𝙘̲𝙩̲ — 𝙎̲𝙩̲𝙪̲𝙙̲𝙚̲𝙣̲𝙩̲ 𝙋̲𝙚̲𝙧̲𝙛̲𝙤̲𝙧̲𝙢̲𝙖̲𝙣̲𝙘̲𝙚̲ 𝙎̲𝙘̲𝙤̲𝙧̲𝙚̲ 𝙋̲𝙧̲𝙚̲𝙙̲𝙞̲𝙘̲𝙩̲𝙤̲𝙧̲ & 𝘼̲𝙘̲𝙖̲𝙙̲𝙚̲𝙢̲𝙞̲𝙘̲ 𝙍̲𝙞̲𝙨̲𝙠̲ 𝘼̲𝙨̲𝙨̲𝙚̲𝙨̲𝙨̲𝙢̲𝙚̲𝙣̲𝙩̲ 𝙎̲𝙮̲𝙨̲𝙩̲𝙚̲𝙢̲** :->

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=flat&logo=github)](https://github.com/aiyaniqbal/student-score-predictor)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.4%2B-F7931E?style=flat&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)

> **Public Repository:** [https://github.com/aiyaniqbal/student-score-predictor](https://github.com/aiyaniqbal/student-score-predictor)

---
### 1] 𝙿̲𝚛̲𝚘̲𝚓̲𝚎̲𝚌̲𝚝̲ 𝙸̲𝚗̲𝚝̲𝚛̲𝚘̲𝚍̲𝚞̲𝚌̲𝚝̲𝚒̲𝚘̲𝚗̲ :

**ScorePredict** is an end-to-end academic performance analysis and prediction platform built using **Python, Scikit-learn, FastAPI, and React**. It combines two independent machine learning models to help predict student examination scores and identify potential academic risks.

The project consists of two modules:

1. **Examination Score Prediction (`Predict Score`):** Uses Multiple Linear Regression with eight input features to predict examination scores on a 0–100 scale. It also provides factor-wise contribution analysis and What-If simulations to understand how changes in inputs affect predicted scores.

2. **Academic Risk Assessment (`Risk Assessment`):** Uses class-weighted Logistic Regression, trained on the UCI Student Performance (Mathematics) dataset, to identify students who may be at academic risk (G3 below 10) and could benefit from early academic support.
---

## 𝟮] 𝙰̲𝚋̲𝚜̲𝚝̲𝚛̲𝚊̲𝚌̲𝚝̲ :

ScorePredict transforms historical student data into an interactive machine learning platform for academic performance prediction and early risk identification. It combines predictive modelling, explainable results, and interactive analysis to support academic self-reflection and mentoring.

The platform consists of two independently trained machine learning pipelines:

- **Module 1 – Score Prediction:** An eight-feature Multiple Linear Regression model, upgraded from an initial five-feature baseline, achieving an **R² score of 0.7515** and **MAE of 0.9097 marks** across 1,322 test records. It also provides factor-wise contribution analysis and live What-If simulations.

- **Module 2 – Risk Assessment:** A class-weighted Logistic Regression model trained on 395 records from the UCI Student Performance (Mathematics) dataset. Using a calibrated probability threshold of 0.45, it achieves **72.39% Balanced Accuracy, 73.08% Recall, and 0.7565 ROC-AUC** for identifying students at academic risk (G3 < 10).

Both models use separate datasets and pipelines to avoid mixing incompatible data. The risk model excludes interim grades G1 and G2 to support early identification before final examinations.

The application is built with **Python, Scikit-learn, FastAPI, Pydantic, React, and Vite**, providing validated prediction APIs and a responsive interactive dashboard.

---

## 𝟯] 𝙿̲𝚛̲𝚘̲𝚋̲𝚕̲𝚎̲𝚖̲ 𝚂̲𝚝̲𝚊̲𝚝̲𝚎̲𝚖̲𝚎̲𝚗̲𝚝̲ :

Academic advisors and students face two key challenges:

- **Lack of Quantitative Explainability:** Traditional academic tracking focuses mainly on post-examination grades and provides limited insight into how controllable factors such as study hours, attendance, tutoring, and access to educational resources contribute to predicted scores.

- **The Skewed-Data Blind Spot:** Many educational prediction projects train Linear Regression models on datasets containing only high-scoring students (`Exam_Score >= 55`). Such models have no actual failing examples to learn from, making them unsuitable for reliable failure-risk identification. Combining incompatible datasets to overcome this limitation can also lead to misleading results.

**ScorePredict addresses these challenges** through two independent machine learning models: an explainable 8-feature score prediction model and a separate pre-examination pass/fail risk classifier. This approach keeps score estimation and academic risk assessment distinct while providing more meaningful predictions and insights.

---

## 𝟰] 𝙾̲𝚋̲𝚓̲𝚎̲𝚌̲𝚝̲𝚒̲𝚟̲𝚎̲𝚜̲ :

1. **Maintain Strict Dataset Independence:** Process and evaluate `StudentPerformanceFactors.csv` and UCI `student-mat.csv` through completely separate preprocessing, training, and inference pipelines.
2. **Prevent Data Leakage:** Wrap `StandardScaler` and `OneHotEncoder(drop='first')` inside Scikit-learn `Pipeline` objects fit exclusively on `X_train`, and derive all UI slider defaults/bounds strictly from training splits.
3. **Quantify Baseline Gains:** Benchmark the upgraded 8-feature regression model against the 5-feature baseline and benchmark the Logistic Regression screener against a `DummyClassifier` baseline.
4. **Enforce Glass-Box Explainability:** Reconstruct predicted scores mathematically (`Intercept + Σ Feature Contributions = Predicted Score`), compute real-inference What-If shifts within observed boundaries, and compute odds ratios (`OR = e^β`).
5. **Prioritize Ethical Early Screening:** Exclude interim grades (`G1`, `G2`), tune decision threshold (`0.45`) for high at-risk Recall, avoid stigmatizing terminology, and supply constructive support recommendations alongside explicit disclaimers.
6. **Deliver Full-Stack Integration:** Serve validated REST endpoints via FastAPI/Uvicorn and interactive dashboards via React/Vite, backed by a one-click Windows startup script (`run.bat`).

---

## 𝟱] 𝙺̲𝚎̲𝚢̲ 𝙵̲𝚎̲𝚊̲𝚝̲𝚞̲𝚛̲𝚎̲𝚜̲ :

- **Real-Time Score Prediction Dashboard (`/predict`):**
  - 5 numerical sliders (`SliderInput`) with dynamic percentage-filled tracks initialized to **training medians**, plus 3 categorical segmented controls initialized to training modes.
  - Semi-circular SVG **Score Gauge** (`ScoreGauge`) showing rounded/exact scores and descriptive score ranges (`Higher Score Range: 75–100`, `Typical Score Range: 60–74`, `Needs Improvement: 45–59`).
  - **Where the Score Comes From (`FactorChart`):** Diverging horizontal bar chart grouping multi-level dummies cleanly into 8 parent bars reconciling `64.63` Baseline + Contributions = Total.
  - **What-If Insights (`WhatIfInsights`):** 8 counterfactual scenario cards running actual `pipeline.predict()` calls within dataset bounds (displaying `"Maximum boundary reached"` when already at ceiling).
  - **Reset & Generate Random:** Restores training medians/modes (`Reset`) or samples a genuine cleaned CSV row via `POST /random-profile` without leaking `Exam_Score`.
  - **Pipeline Switcher & Additional 4-Feature Model (`ExperimentalPredictorPanel`):** Switches cleanly between **`Standard 8-Feature Model`** (default) and **`Additional 4-Feature Model`** (`4-FEATURE` badge), rendering **`Additional 4-Feature Harmonized Model`** (`MULTI-DATASET` badge) with `1`-step `Previous_Scores` and `0.1`-step `Attendance`/`Hours_Studied` sliders, binary `Tutoring` Yes/No toggle, **Reset**, **Generate Random** (`POST /experimental/random-profile`), Raw Model Output + `[0, 100]` display clipping note, and a **Dataset & Validation Note**.
- **Early Academic Risk Screening (`/risk-assessment`, tagged `Experimental Feature`):**
  - Marked with an `Experimental` badge in navigation and `EXPERIMENTAL FEATURE` tag in the UI header/dashboard as a secondary companion to the primary Linear Regression project.
  - 10 pre-examination behavioral/support inputs from the UCI Mathematics domain (excluding `G1`, `G2`, `G3`).
  - Probability progress meter compared visually against the **`45%` (`0.45`) decision threshold**.
  - Non-judgmental screening headlines (`Academic Support Recommended` vs `Lower Predicted Academic Risk`), educational disclaimer, random UCI profile sampling (`/risk/random-profile`), and tailored **Recommended Support Actions**.
- **Linear Regression & Model Insights (`/insights`):**
  - Prominent **8-Feature Multiple Linear Regression Showcase** up front displaying `Test R²` (`0.7515`), `MAE` (`0.9097 pts`), `RMSE` (`1.8127 pts`), `5-Fold CV R²` (`0.6563`), and the live fitted standardized OLS equation.
  - Dataset provenance, score distribution histogram, `5F vs 8F Primary vs Additional 4F` Linear Regression comparison table, high-score ceiling analysis, Pearson correlations, **all 4** numerical bivariate trend charts (`Hours_Studied`, `Attendance`, `Previous_Scores`, `Tutoring_Sessions`), and standardized regression coefficients.
  - UCI Risk Classifier section clearly separated and badged **`EXPERIMENTAL FEATURE`** alongside Confusion Matrices (Logistic vs Dummy) and odds ratios.

---

## 𝟲] 𝚃̲𝚎̲𝚌̲𝚑̲𝚗̲𝚘̲𝚕̲𝚘̲𝚐̲𝚒̲𝚎̲𝚜̲ 𝚄̲𝚜̲𝚎̲𝚍̲ & 𝚃̲𝚑̲𝚎̲𝚒̲𝚛̲ 𝙿̲𝚞̲𝚛̲𝚙̲𝚘̲𝚜̲𝚎̲𝚜̲ :

| Layer | Technology | Version / Constraint | Purpose in ScorePredict |
| :--- | :--- | :--- | :--- |
| **Language** | Python | `3.10+` | Core language for data cleaning, ML pipelines, and backend APIs |
| **Data Processing** | Pandas / NumPy | `>=2.2.0` / `>=1.26.0` | CSV ingestion (`sep=','` and `sep=';'`), filtering, groupby EDA, odds ratios |
| **Machine Learning** | Scikit-learn | `>=1.4.0` | `ColumnTransformer`, `StandardScaler`, `OneHotEncoder`, `Pipeline`, `LinearRegression`, `LogisticRegression`, `DummyClassifier`, CV, evaluation |
| **Serialization** | Joblib | `>=1.3.0` | Serializing/loading `.pkl` trained pipelines cleanly |
| **Backend Web API** | FastAPI + Uvicorn | `>=0.110.0` / `>=0.28.0` | REST endpoints, CORS middleware, lifespan loading, Swagger `/docs` |
| **Validation** | Pydantic | `>=2.6.0` | Strict request/response schema types, literal checks, numeric bounds |
| **Frontend UI** | React + Vite | `^18.3.1` / `^6.0.1` | Component dashboard, state debouncing (`250ms`), ErrorBoundary, HMR bundling |
| **Routing & Icons** | React Router + Lucide | `^6.28.0` / `^1.16.0` | Client navigation (`/`, `/predict`, `/risk-assessment`, `/insights`, `/about`) & icons |
| **Charts** | Recharts | `^2.13.3` | Responsive SVG bar and line charts on the `/insights` page |
| **Automation** | Windows Batch (`run.bat`) | Windows CMD | Pre-flight environment check, auto-training, dependency setup, server launch |

---

## 𝟳] 𝙳̲𝚊̲𝚝̲𝚊̲𝚜̲𝚎̲𝚝̲ 𝙸̲𝚗̲𝚏̲𝚘̲𝚛̲𝚖̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲ :

| Property | Dataset 1: Student Performance Factors | Dataset 2: UCI Student Performance (Mathematics) |
| :--- | :--- | :--- |
| **Local File** | `data/StudentPerformanceFactors.csv` | `data/student-mat.csv` (`sep=';'`) |
| **Origin** | Kaggle (Lai Nguyen) | UCI ML Repository (Paulo Cortez, 2008) |
| **Raw Records / Columns** | `6,607` records / `20` columns | `395` records / `33` columns |
| **Cleaned Usable Records** | **`6,606`** (`1` removed: row 1525 had `Exam_Score = 101`) | **`395`** (`0` removed) |
| **Missing Values / Duplicates** | `0` nulls in selected features & target; `0` full duplicates | `0` nulls across selected features & `G3` |
| **Train / Test Split (80:20)** | `5,284` train / `1,322` test (`random_state=42`) | `316` train / `79` test (`stratify=y`, `random_state=42`) |
| **Target Distribution** | `Exam_Score` (`55–100`, mean `67.23`, std `3.87`, `0` rows `<55`, `42` rows [`0.64%`] `>80`) | `at_risk = (G3 < 10)`: `130` At Risk (`32.91%`), `265` Pass (`67.09%`); `G3` `0–20` mean `10.42` |

---

## 𝟴] 𝙼̲𝚘̲𝚍̲𝚎̲𝚕̲ 𝙳̲𝚎̲𝚜̲𝚌̲𝚛̲𝚒̲𝚙̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ & 𝙴̲𝚚̲𝚞̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ :

### Module 1: Eight-Feature Multiple Linear Regression (`backend/ml/`)
- **Selected Input Features (8):**
  - *Numerical (5, standardized with `StandardScaler` fit on `X_train`):* `Hours_Studied` (`1–44`, train median `20.0`), `Attendance` (`60–100%`, median `80.0`), `Previous_Scores` (`50–100`, median `75.0`), `Sleep_Hours` (`4–10`, median `7.0`), `Tutoring_Sessions` (`0–8`, median `1`).
  - *Categorical (3, encoded with `OneHotEncoder(drop='first')`):* `Extracurricular_Activities` (`No`/`Yes`, mode `Yes`), `Access_to_Resources` (`Low`/`Medium`/`High`, mode `Medium`), `Parental_Involvement` (`Low`/`Medium`/`High`, mode `Medium`).
- **Fitted Regression Equation (`model_metadata.json`):**
  $$\hat{y} = 64.6322 + 1.7417 z_{\text{hours}} + 2.2908 z_{\text{att}} + 0.6889 z_{\text{prev}} - 0.0131 z_{\text{sleep}} + 0.6002 z_{\text{tutor}} + 0.5816 x_{\text{ec\_yes}} + 1.1323 x_{\text{res\_med}} + 2.1027 x_{\text{res\_high}} + 0.9679 x_{\text{par\_med}} + 2.0410 x_{\text{par\_high}}$$
  where $z_j = (x_j - \mu_j)/\sigma_j$ using training split means/stds.

### Module 2: Academic Risk Detection (`backend/risk_model/`)
- **Algorithm:** `LogisticRegression(random_state=42, class_weight='balanced', max_iter=1000)`
- **Selected Pre-Examination Features (10) — `G1` & `G2` strictly excluded:**
  - *Numeric / Ordinal (4, `StandardScaler`):* `age` (`15–22`, train median `17`), `studytime` (`1` `<2h` to `4` `>10h`, median `2`), `failures` (`0–3`, median `0`), `absences` (`0–75`, median `4`).
  - *Binary Categorical (6, `OneHotEncoder(drop='first')` on `'no'`/`'yes'`):* `schoolsup` (train mode `'no'`), `famsup` (`'yes'`), `paid` (`'no'`), `activities` (`'no'`), `higher` (`'yes'`), `internet` (`'yes'`).
- **Probability & Decision Rule:**
  $$P(\text{At Risk} \mid \mathbf{x}) = \frac{1}{1 + e^{-(0.0746 + \mathbf{w}^T \mathbf{x})}}$$
  Flagged as `At Risk` (`"Academic Support Recommended"`) when $P \ge 0.45$, optimizing sensitivity to failing students.
- **Key Standardized Weights & Odds Ratios ($OR = e^{\beta}$):**
  - `failures`: $+0.6279$ ($OR = 1.8737$, Increases Risk)
  - `age`: $+0.3504$ ($OR = 1.4196$, Increases Risk)
  - `absences`: $+0.1070$ ($OR = 1.1130$, Increases Risk)
  - `higher_yes`: $-0.5302$ ($OR = 0.5885$, Reduces Risk)
  - `internet_yes`: $-0.1803$ ($OR = 0.8350$, Reduces Risk)
  - `studytime`: $-0.0398$ ($OR = 0.9610$, Reduces Risk)
  - `paid_yes`: $-0.0204$ ($OR = 0.9798$, Reduces Risk)
  - `activities_yes`: $+0.1820$ ($OR = 1.1996$, Increases Risk)
  - `schoolsup_yes` ($+0.8424$, $OR = 2.3219$) & `famsup_yes` ($+0.5124$, $OR = 1.6693$): Positive observational association due to selection effect (remedial school/family support is typically assigned to already struggling students).

---

## 𝟵] 𝙼̲𝚎̲𝚝̲𝚑̲𝚘̲𝚍̲𝚘̲𝚕̲𝚘̲𝚐̲𝚢̲ & 𝚂̲𝚢̲𝚜̲𝚝̲𝚎̲𝚖̲ 𝙰̲𝚛̲𝚌̲𝚑̲𝚒̲𝚝̲𝚎̲𝚌̲𝚝̲𝚞̲𝚛̲𝚎̲ :
 
```
[DS1 CSV (6,606)] -> backend/ml/preprocess.py -> Pipeline(Scaler+OHE+LinearReg) -> linear_model.pkl
                                                                                        |
[DS2 CSV (395)]   -> backend/risk_model/preprocess.py -> Pipeline(Scaler+OHE+LogReg) -> academic_risk_model.pkl
                                                                                        |
                                       FastAPI (backend/app/main.py + routes.py + schemas.py)
                                                              |
                                                   HTTP / JSON + CORS (Port 8000)
                                                              |
                                         React 18 + Vite UI (frontend/src/, Port 5173)
```

---

## 𝟭𝟬] 𝙰̲𝚌̲𝚝̲𝚞̲𝚊̲𝚕̲ 𝚅̲𝚎̲𝚛̲𝚒̲𝚏̲𝚒̲𝚎̲𝚍̲ 𝙴̲𝚟̲𝚊̲𝚕̲𝚞̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲ 𝙼̲𝚎̲𝚝̲𝚛̲𝚒̲𝚌̲𝚜̲ :

> *Note: In regression, $R^2$ represents proportion of variance explained, **not** classification accuracy.*

### Module 1: Score Prediction (Test Split: 1,322 samples)
| Evaluation Metric | 5-Feature Baseline | 8-Feature Production | Comparison |
| :--- | :--- | :--- | :--- |
| **R² Score (Variance Explained)** | `0.6584` | **`0.7515`** | `+14.1%` relative variance gain |
| **Mean Absolute Error (MAE)** | `1.3242 marks` | **`0.9097 marks`** | `-31.3%` error reduction |
| **Mean Squared Error (MSE)** | `4.5179` | **`3.2857`** | `-27.3%` squared error reduction |
| **Root Mean Squared Error (RMSE)** | `2.1255 marks` | **`1.8127 marks`** | `-14.7%` RMSE reduction |
| **5-Fold Cross-Validation R²** | `0.5673` (`± 0.0526`) | **`0.6563`** (`± 0.0646`) | `+0.0890` CV improvement |
| **Observed Max / Theoretical Ceiling** | `77.03` / `79.61` marks | **`79.27` / `84.73` marks** | Crosses 80+ ceiling |

### Module 2: Academic Risk Screening (Stratified Test Split: 79 samples — 26 At Risk, 53 Pass)
| Metric | Dummy Baseline (`most_frequent`, $t=0.50$) | Logistic Regression (`balanced`, $t=0.45$) |
| :--- | :--- | :--- |
| **Balanced Accuracy** | `0.5000` (`50.00%`) | **`0.7239` (`72.39%`)** |
| **Recall (At-Risk Sensitivity)** | `0.0000` (`0 / 26`) | **`0.7308` (`19 / 26`)** |
| **Precision (Positive Predictive Value)** | `0.0000` | **`0.5588` (`19 / 34`)** |
| **F1-Score (At-Risk)** | `0.0000` | **`0.6333`** |
| **ROC-AUC / PR-AUC** | `0.5000` / `0.3291` | **`0.7565` / `0.6141`** |
| **Brier Calibration Score** | `0.3291` | **`0.2006`** (lower is better) |
| **Confusion Matrix (`TN, FP, FN, TP`)** | `53, 0, 26, 0` (misses 100% at-risk) | **`38, 15, 7, 19`** |
| **5-Fold Stratified CV (`n=316`, $t=0.45$)** | — | `Bal Acc 0.6378 \| F1 0.5316 \| ROC-AUC 0.6725 \| Recall 0.6058` |

---

## 10.5. Additional 4-Feature Harmonized Model (`backend/experimental/`)

To investigate whether synthetic low-score observations improve mark prediction below `55` without disturbing the **Standard 8-Feature Model** (`R² = 0.7515`, `MAE = 0.9097`), ScorePredict includes an isolated **Additional 4-Feature Harmonized Model** selectable via the **`Additional 4-Feature Model`** (`4-FEATURE` badge) button in the `/predict` page pipeline switcher (`ExperimentalPredictorPanel.jsx`, tagged `MULTI-DATASET` with an explicit **Dataset & Validation Note**). It includes **`Reset`** (5,604-row training medians/modes) and **`Generate Random`** (`POST /experimental/random-profile`) with `0.1`-step precision on `Attendance` and `Hours_Studied`.

### Additional Dataset & Feature Harmonization
- **Dataset Sources:**
  - *Original Kaggle Baseline (`kaggle_student_performance_factors_synthetic`):* `6,606` cleaned rows (`5,284` train / `1,322` untouched holdout test; `0` scores below `55`).
  - *Statistics Quest Student Exam Scores (`statistics_quest_synthetic`):* `400` deterministic synthetic grade-11 mathematics records (`CC0-1.0`, seed `20241022`, downloaded to `data/raw/statistics_quest_student_scores.csv`), split independently via `80:20` stratified on `Exam_Score < 55` into **`320` train (`22 < 55`)** and **`80` held-out test (`5 < 55`)**. Merged audit table saved at `data/processed/student_scores_experimental_merged.csv` (`7,006` rows).
- **Four Harmonized Features:**
  1. `Previous_Scores` (`0–100`, mapped from Kaggle `Previous_Scores` & SQ `prior_score`)
  2. `Attendance` (`0–100%`, mapped from `Attendance` & `attendance_pct`)
  3. `Hours_Studied` (`hours/week`, mapped from `Hours_Studied` [mean `20.0`] & SQ `study_hours_week` [mean `4.81`])
  4. `has_tutoring` (`0/1` lossy binary coarsening: Kaggle `Tutoring_Sessions > 0 -> 1 else 0`, SQ `tutoring == True -> 1 else 0`)
- *Excluded Unavailable Fields:* `Sleep_Hours`, `Extracurricular_Activities`, `Access_to_Resources`, and `Parental_Involvement` are never fabricated or imputed.

### Controlled Experimental Comparison Results
- **Untouched Kaggle Holdout (`n = 1,322`):**
  - *Model B (Original-Data 4-Feature Baseline, `5,284` train):* `R² = 0.6653`, `MAE = 1.3052`, `RMSE = 2.1038`
  - *Model D (`100`-SQ Augmentation Ablation, `5,384` train):* `R² = 0.6563`, `MAE = 1.3346`, `RMSE = 2.1319` (`-0.0090` R², `+0.0294` MAE vs Model B)
  - *Model C (`320`-SQ Main Experimental Model, `5,604` train):* `R² = 0.6045`, `MAE = 1.4927`, `RMSE = 2.2870` (`-0.0608` R², `+0.1875` MAE vs Model B)
  - *3-Feature Tutoring Ablation (`5,604` train, no `has_tutoring`):* `R² = 0.6032`, `MAE = 1.4970`, `RMSE = 2.2908`
- **Statistics Quest Synthetic Holdout (`n = 80`):**
  - *Model C (`320`-SQ):* `R² = 0.0201`, `MAE = 8.9618`, `RMSE = 10.9398`, `Pred Range = [62.88, 70.67]`; **`Below 55 (n=5 synthetic)`:** `MAE = 12.3474` *(vs Model B `MAE = 10.5551`)*.
- **Key Experimental Findings & Limitations:** Because `0` real `<55` rows exist in the original dataset and pooling mismatched study-hour distributions shifted the intercept/slopes, **synthetic augmentation did NOT improve low-score prediction** (`Model C` degraded untouched Kaggle metrics and predicted `62.88` minimum on SQ holdout). Real-world accuracy below `55` remains unverified.

### Additional 4-Feature Training, Evaluation & API Endpoints
```bash
# Retrain 4-feature pipeline, ablations & save diagnostics
python -m backend.experimental.train

# Run automated dataset, split, ML & API tests (5 tests)
python -m pytest backend/tests/test_experimental.py -v
```
- `GET /experimental/metadata` — Additional 4-feature model metadata, provenance, mappings, and holdout results.
- `POST /experimental/predict` — Independent inference accepting `{Previous_Scores, Attendance, Hours_Studied, has_tutoring}` with `raw_predicted_score`, `[0, 100]` display clipping indicator, and synthetic dataset disclaimer.
- `POST /experimental/random-profile` — Samples 1 harmonized 4-feature profile from `data/processed/student_scores_experimental_merged.csv` (never returns `Exam_Score` or split metadata).

For complete details, see [`docs/Dataset_Integration_Report.md`](docs/Dataset_Integration_Report.md).

---

## 𝟭𝟭] 𝙸̲𝚗̲𝚜̲𝚝̲𝚊̲𝚕̲𝚕̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲ & 𝙴̲𝚡̲𝚎̲𝚌̲𝚞̲𝚝̲𝚒̲𝚘̲𝚗̲ 𝙸̲𝚗̲𝚜̲𝚝̲𝚛̲𝚞̲𝚌̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ :

### Prerequisites
- **Python 3.10+** and **pip**
- **Node.js 18+** and **npm**

### Option A: One-Click Windows Launcher
```bash
git clone https://github.com/aiyaniqbal/student-score-predictor.git
cd student-score-predictor
.\run.bat
```
`run.bat` verifies Python/Node, automatically trains `linear_model.pkl` and `academic_risk_model.pkl` if missing, installs `frontend/node_modules/` if missing, opens FastAPI (`http://127.0.0.1:8000`) and Vite (`http://localhost:5173`), and launches your browser.

### Option B: Manual Setup & Startup
```bash
# 1. Install backend dependencies & train/verify pipelines
pip install -r backend/requirements.txt
python -m backend.ml.train
python -m backend.risk_model.train

# 2. Start FastAPI backend server (Terminal 1)
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload

# 3. Install frontend dependencies & start Vite dev server (Terminal 2)
cd frontend
npm install
npm run dev
```
- Web UI: `http://localhost:5173`
- Risk Assessment Route: `http://localhost:5173/risk-assessment`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

---

## 𝟭𝟮] 𝙰̲𝙿̲𝙸̲ 𝙴̲𝚗̲𝚍̲𝚙̲𝚘̲𝚒̲𝚗̲𝚝̲𝚜̲ :

All **12** routes are mounted both at root (`/`) and under `/api` (e.g., `/predict` and `/api/predict`):

| Module | Method | Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| **Model 1 (8F)** | `GET` | `/health` | Check server health and regression model readiness |
| **Model 1 (8F)** | `GET` | `/metadata` | Retrieve 8-feature ranges, training medians/modes, coefficients, baseline comparison |
| **Model 1 (8F)** | `POST` | `/predict` | Compute predicted score, descriptive band, 8 grouped contributions, 8 what-if scenarios |
| **Model 1 (8F)** | `POST` | `/random-profile` | Sample 1 cleaned 8-feature profile (never returns `Exam_Score`) |
| **Shared EDA** | `GET` | `/insights` | Return dataset statistics, score distribution, correlations, bivariate trends, and UCI risk analytics |
| **Model 2 (Risk)** | `GET` | `/risk/health` | Check UCI risk classifier readiness |
| **Model 2 (Risk)** | `GET` | `/risk/metadata` | Retrieve UCI dataset stats, evaluation metrics, confusion matrices, odds ratios, defaults |
| **Model 2 (Risk)** | `POST` | `/risk/predict` | Compute failure risk probability, `0.45` threshold verdict, disclaimer, support actions |
| **Model 2 (Risk)** | `POST` | `/risk/random-profile` | Sample 1 real 10-feature profile from `student-mat.csv` (never returns `G3`) |
| **Additional 4F** | `GET` | `/experimental/metadata` | Retrieve harmonized 4-feature metadata, provenance, mappings, and holdout results |
| **Additional 4F** | `POST` | `/experimental/predict` | Compute 4-feature prediction (`raw_predicted_score`, display clipping flag, disclaimer) |
| **Additional 4F** | `POST` | `/experimental/random-profile` | Sample 1 harmonized 4-feature profile (never returns `Exam_Score`) |

---

## 𝟭𝟯] 𝙿̲𝚛̲𝚘̲𝚓̲𝚎̲𝚌̲𝚝̲ 𝙵̲𝚒̲𝚕̲𝚎̲ 𝚂̲𝚝̲𝚛̲𝚞̲𝚌̲𝚝̲𝚞̲𝚛̲𝚎̲ :

```
student-score-predictor/
├── .gitignore
├── README.md
├── run.bat
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                                    # FastAPI app, lifespan, CORS, router mounting
│   │   ├── predictor.py                               # Module 1 Predictor + What-If + Insights cache
│   │   ├── routes.py                                  # All 12 REST endpoints (9 production + 3 additional 4F)
│   │   └── schemas.py                                 # 21 Pydantic validation & response schemas
│   ├── ml/
│   │   ├── evaluate.py                                # MAE/MSE/RMSE/R², KFold CV, distributions
│   │   ├── preprocess.py                              # DS1 cleaning, bounds, Scaler + OHE transformers
│   │   └── train.py                                   # Trains 5- vs 8-feature MLR, exports artifacts
│   ├── models/
│   │   ├── linear_model.pkl                           # Serialized 8-feature MLR Pipeline
│   │   └── model_metadata.json                        # Verified regression stats, weights, defaults
│   └── risk_model/
│       ├── __init__.py
│       ├── evaluate.py                                # Precision/Recall/F1/BalAcc/AUC/Brier + StratifiedCV
│       ├── predictor.py                               # RiskPredictor, 0.45 thresholding, recommendations
│       ├── preprocess.py                              # UCI csv (; sep) validation, G3<10 binarization
│       ├── train.py                                   # Logistic vs Dummy training, odds ratios, export
│       └── models/
│           ├── academic_risk_model.pkl                # Serialized Logistic Regression Pipeline
│           └── risk_metadata.json                     # Verified UCI metrics, confusion matrix, odds ratios
│   ├── experimental/
│   │   ├── __init__.py
│   │   ├── data_loader.py                             # Harmonization, IDs & 80:20 train/test split alignment
│   │   ├── preprocessing.py                           # 4-feature & 3-feature ColumnTransformer pipelines
│   │   ├── train.py                                   # Model A/B/C/D + tutoring ablation training script
│   │   ├── evaluate.py                                # Overall, per-band (<55..100) & residual evaluation
│   │   ├── predict.py                                 # Isolated ExperimentalPredictor & random profile sampler
│   │   ├── metadata.py                                # Loads experimental_metadata.json
│   │   ├── models/
│   │   │   ├── experimental_linear_model.pkl          # Serialized Model C (320 SQ + 5,284 Kaggle)
│   │   │   └── experimental_metadata.json             # Experimental configuration & holdout metrics
│   │   └── results/
│   │       └── evaluation_diagnostics.json            # Complete Model A/B/C/D & ablation diagnostics
│   └── tests/
│       └── test_experimental.py                       # Automated dataset, split, ML & API tests
├── data/
│   ├── StudentPerformanceFactors.csv                  # 6,607 Kaggle student profiles (Module 1)
│   ├── student-mat.csv                                # 395 UCI Math records (Module 2)
│   ├── raw/
│   │   └── statistics_quest_student_scores.csv        # 400 synthetic grade-11 math profiles (CC0-1.0)
│   └── processed/
│       └── student_scores_experimental_merged.csv     # 7,006 audit rows with record_id & split_role
├── docs/
│   ├── Dataset_Integration_Report.md                  # 25-section synthetic integration & evaluation report
│   ├── project-report.md                              # Academic engineering report (Markdown)
│   ├── ScorePredict_File_Structure.txt                # File-by-file technical reference guide
│   ├── ScorePredict_Presentation_Content.txt          # Text notes for mandatory 12-slide PPT
│   ├── ScorePredict_Presentation_Speaker_Notes.txt    # Spoken script, transitions & slide Q&As
│   ├── ScorePredict_Project_Summary.txt               # Full 41-section project study summary
│   ├── ScorePredict_Viva_Questions_and_Answers.txt    # 153 detailed viva Q&As across Categories A–L
│   └── ScorePredict_Viva_Quick_Revision.txt           # Last-minute revision pitches, metrics & diffs
└── frontend/
    ├── .env.example                                   # VITE_API_BASE_URL template
    ├── index.html                                     # Entry HTML & Google Fonts
    ├── package.json & package-lock.json               # React, Vite, Recharts, Lucide dependencies
    ├── vite.config.js                                 # Vite server configuration (port 5173)
    └── src/
        ├── App.jsx & main.jsx                         # BrowserRouter, ErrorBoundary, layout
        ├── api/client.js                              # Centralized fetch wrapper (12 API helpers)
        ├── components/                                # Navbar, SliderInput, ScoreGauge, FactorChart,
        │                                              # ExperimentalPredictorPanel, WhatIfInsights, etc.
        ├── pages/                                     # Home, Predict, RiskAssessment, Insights, About
        └── styles/                                    # theme.css & global.css
```

### Project Documentation (`docs/`)

| Document | Format | Coverage |
| :--- | :--- | :--- |
| [Dataset Integration Report](docs/Dataset_Integration_Report.md) | Markdown | 25-section technical report on Statistics Quest harmonization, splits, ablations & API/UI |
| [Project Engineering Report](docs/project-report.md) | Markdown | Dual-module ML engineering report + Additional 4-Feature addendum |
| [Complete Project Summary](docs/ScorePredict_Project_Summary.txt) | Text | Comprehensive study guide covering architecture, math, APIs & Generate Random |
| [Repository File Structure](docs/ScorePredict_File_Structure.txt) | Text | File-by-file technical reference across all 68 tracked repository files |
| [Viva Questions & Answers](docs/ScorePredict_Viva_Questions_and_Answers.txt) | Text | Structured viva Q&A bank across Categories A–L (including 4-feature & synthetic studies) |
| [Viva Quick Revision](docs/ScorePredict_Viva_Quick_Revision.txt) | Text | High-yield elevator pitches, equations, comparison tables & top quick-recall answers |
| [Presentation Content](docs/ScorePredict_Presentation_Content.txt) | Text | 12-slide presentation text content synced with verified metrics & 12 REST endpoints |
| [Presentation Speaker Notes](docs/ScorePredict_Presentation_Speaker_Notes.txt) | Text | Natural spoken slide scripts, transitions & anticipated panel questions |

---

## 𝟭𝟰] 𝙻̲𝚒̲𝚖̲𝚒̲𝚝̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ & 𝙴̲𝚝̲𝚑̲𝚒̲𝚌̲𝚊̲𝚕̲ 𝙲̲𝚘̲𝚗̲𝚜̲𝚒̲𝚍̲𝚎̲𝚛̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ :

- **Association vs. Causality:** Regression slopes and logistic odds ratios capture empirical associations in historical datasets; they do not guarantee causal outcomes (e.g., `schoolsup` positively correlates with risk due to remedial selection bias).
- **Linear Additive Assumptions:** Module 1 assumes additive feature impacts and cannot capture complex non-linear interactions.
- **Regression to the Mean:** Because `99.36%` of Dataset 1 scores fall at or below `80` (min `55`, mean `67.23`), predicted dataset scores peak at `79.27` (with a theoretical ceiling of `84.73`).
- **Cohort Specificity:** Dataset 2 captures `395` Portuguese secondary mathematics students (2008); deploying in Indian colleges or other institutions requires local retraining and external validation.
- **Advisory Screening Policy:** Risk estimates are statistical probabilities—never guarantees or punitive judgments—and must remain subordinate to teacher and advisor review.

---

## 𝟭𝟱] 𝙵̲𝚞̲𝚝̲𝚞̲𝚛̲𝚎̲ 𝚂̲𝚌̲𝚘̲𝚙̲𝚎̲ :

- Collect longitudinal local institutional datasets (LMS engagement, lab attendance, quiz scores) for multi-batch temporal validation.
- Benchmark regularized linear models (`Ridge`/`Lasso`) and non-linear ensembles (`RandomForest`, `GradientBoosting`/`XGBoost`) with **SHAP** explainability.
- Implement faculty authentication, database persistence, and batch CSV class roster upload for counselor triage.
- Add automated `pytest` backend tests and `Vitest` frontend tests in CI.

---

## 𝟭𝟲. 𝙳̲𝚊̲𝚝̲𝚊̲𝚜̲𝚎̲𝚝̲ 𝙲̲𝚒̲𝚝̲𝚊̲𝚝̲𝚒̲𝚘̲𝚗̲𝚜̲ :

1. **Dataset 1 (Score Prediction):** Nguyen, L. *Student Performance Factors*. Kaggle. [https://www.kaggle.com/datasets/lainguyn123/student-performance-factors](https://www.kaggle.com/datasets/lainguyn123/student-performance-factors)
2. **Dataset 2 (Academic Risk Screening):** Cortez, P., & Silva, A. (2008). *Student Performance*. UCI Machine Learning Repository. DOI: [10.24432/C5TG7T](https://doi.org/10.24432/C5TG7T) (Licensed under CC BY 4.0).
3. **Dataset 3 (Experimental Synthetic Integration):** Statistics Quest / Formula Quest. *Student exam scores (`student_scores` v1)*. [https://formulaquest.net/statistics/datasets/student_scores](https://formulaquest.net/statistics/datasets/student_scores) (Deterministic synthetic data, seed `20241022`, Licensed under CC0-1.0).

# ScorePredict — Student Performance Score Predictor
## Academic Engineering Project Report: Dual-Module Predictive System

---

### Executive Summary

**ScorePredict** is an academic engineering application designed to predict and analyze secondary and higher secondary student academic outcomes based on academic commitments, resource access, and individual lifestyle indicators. Employing a dual-module architecture, the system combines:

1. **Model 1: Examination Score Estimation:** An eight-feature **Multiple Linear Regression (MLR)** model predicting continuous examination scores ($0–100$) using the Student Performance Factors dataset ($R^2 = 0.7515$, $\text{MAE} = 0.9097$ marks).
2. **Model 2: Academic Risk Screening:** A class-weighted **Logistic Regression** early-warning classifier trained on the benchmark UCI Student Performance (Mathematics) dataset to identify students at risk of academic failure ($G3 < 10$) prior to examinations (Balanced Accuracy $= 72.39\%$, Risk Recall $= 73.08\%$, $\text{ROC-AUC} = 0.7565$).

The dual-module design addresses a critical limitation identified during empirical analysis: the primary dataset contains an extremely compressed score distribution centered at $67.24 \pm 3.9$ marks with virtually no failing records, rendering it incapable of learning academic risk. By incorporating the UCI benchmark as an independent, specialized classifier, ScorePredict provides both continuous grade estimation and early-intervention risk screening without compromising data integrity.

---

### 1. Problem Statement & Research Motivation

Student academic success is driven by interrelated behaviors, including regular classroom engagement, independent study investment, prior academic foundation, sleep habits, tutoring support, and household resource availability.

The objectives of this project are:
1. To implement an end-to-end machine learning pipeline utilizing Multiple Linear Regression to estimate final examination scores ($0–100$).
2. To provide exact mathematical decomposition of grouped feature contributions ($Baseline + \sum Contributions = Prediction$).
3. To enable real-time "What-If" sensitivity simulations across all 8 factors computed directly through model inference.
4. To solve the low-score detection deficit by implementing a complementary Academic Risk Detection module trained on the UCI Mathematics dataset.
5. To benchmark the risk classifier against a dummy baseline to demonstrate statistically significant discriminative power.

---

### 2. Dataset Descriptions & Provenance

#### Dataset 1: Student Performance Factors (Model 1)
- **Origin / Source:** Kaggle (`lainguyn123/student-performance-factors`)
- **Initial Record Count:** 6,607 rows across 20 multivariate columns
- **Usable Records After Cleaning:** 6,606 records (1 record pruned due to out-of-range examination score of 101)
- **Local Location:** `data/StudentPerformanceFactors.csv`
- **Target Variable:** `Exam_Score` (Continuous Float, bounded between $0$ and $100$, mean $= 67.24$, std $= 3.90$).

#### Dataset 2: UCI Student Performance — Mathematics (Model 2)
- **Origin / Source:** UCI Machine Learning Repository (`student-mat.csv`), Cortez and Silva (2008)
- **Citation:** Cortez, P., & Silva, A. (2008). Using data mining to predict secondary school student performance.
- **Record Count:** 395 students across 33 socio-demographic and academic attributes
- **Empirical Target Distribution:** 130 At Risk ($G3 < 10$, $32.9\%$), 265 Likely to Pass ($G3 \ge 10$, $67.1\%$)
- **Local Location:** `data/student-mat.csv`

---

### 3. Model 1: Eight-Feature Multiple Linear Regression

#### Feature Specification

| Input Feature | Dataset Column | Data Type | Permissible Range / Options | Domain Meaning |
| :--- | :--- | :--- | :--- | :--- |
| **Study Hours** | `Hours_Studied` | Continuous Float | $1.0 - 44.0$ hrs/wk | Independent study time invested per week |
| **Attendance** | `Attendance` | Continuous Float | $60.0 - 100.0$ % | Classroom attendance percentage |
| **Previous Score** | `Previous_Scores` | Continuous Float | $50.0 - 100.0$ pts | Examination score achieved in preceding test |
| **Sleep Hours** | `Sleep_Hours` | Continuous Float | $4.0 - 10.0$ hrs/night | Average nightly sleep duration |
| **Tutoring Sessions** | `Tutoring_Sessions` | Discrete Integer | $0 - 8$ sessions | Monthly academic tutoring sessions attended |
| **Extracurricular** | `Extracurricular_Activities` | Categorical String | `Yes`, `No` | Active participation in clubs/sports |
| **Access to Resources** | `Access_to_Resources` | Categorical String | `Low`, `Medium`, `High` | Availability of educational materials & tech |
| **Parental Involvement** | `Parental_Involvement` | Categorical String | `Low`, `Medium`, `High` | Level of household academic engagement |

#### Mathematical Model Formulation

$$\hat{y} = \beta_0 + \sum_{j=1}^{5} \beta_j \left( \frac{x_j - \mu_j}{\sigma_j} \right) + \beta_{\text{ec}} \cdot x_{\text{ec\_yes}} + \sum_{k \in \{\text{Med}, \text{High}\}} \beta_{\text{res}, k} \cdot x_{\text{res}, k} + \sum_{m \in \{\text{Med}, \text{High}\}} \beta_{\text{par}, m} \cdot x_{\text{par}, m}$$

Where $\beta_0 = 64.6322$ (Model Intercept). Standardized regression weights:
- `Attendance`: $+2.2908$
- `Hours_Studied`: $+1.7417$
- `Access_to_Resources (High)`: $+2.1027$
- `Parental_Involvement (High)`: $+2.0410$
- `Access_to_Resources (Medium)`: $+1.1323$
- `Parental_Involvement (Medium)`: $+0.9679$
- `Previous_Scores`: $+0.6889$
- `Tutoring_Sessions`: $+0.6002$
- `Extracurricular_Activities_Yes`: $+0.5816$
- `Sleep_Hours`: $-0.0131$

#### Model 1 Comparative Evaluation

| Metric | Five-Feature Baseline | Eight-Feature Production | Relative Improvement |
| :--- | :--- | :--- | :--- |
| **$R^2$ Score** | **0.6584** | **0.7515** | **+14.1%** variance explained |
| **Mean Absolute Error (MAE)** | **1.3242 marks** | **0.9097 marks** | **-31.3%** error reduction |
| **Mean Squared Error (MSE)** | **4.5179** | **3.2857** | **-27.3%** residual variance |
| **Root Mean Squared Error (RMSE)** | **2.1255 marks** | **1.8127 marks** | **-14.7%** error penalty reduction |
| **5-Fold Cross-Validation $R^2$** | **0.6563** ($\pm 0.065$) | **0.6563** ($\pm 0.065$) | Stable generalization |
| **Observed Max Prediction** | **77.03 marks** | **79.27 marks** | Expanded cohort coverage |
| **Theoretical Boundary Ceiling** | **79.61 marks** | **84.73 marks** | Extends into 80+ range |

---

### 4. Model 2: Academic Risk Screening (UCI Mathematics)

#### Feature Selection & Pre-Examination Rationale
To function as an actionable **early-warning system**, Model 2 intentionally excludes $G1$ (first period grade) and $G2$ (second period grade). Including interim grades would turn the model into a trivial late-stage grade predictor rather than an early intervention tool.

The 10 selected pre-examination indicators are:
1. `age`: Student age (15 to 22 years)
2. `studytime`: Weekly study hours (1: <2h, 2: 2-5h, 3: 5-10h, 4: >10h)
3. `failures`: Past class failures (0, 1, 2, or 3+)
4. `absences`: Number of school absences (0 to 93)
5. `schoolsup`: Extra educational support from school (yes/no)
6. `famsup`: Family educational support (yes/no)
7. `paid`: Extra paid tutoring classes within course subjects (yes/no)
8. `activities`: Extracurricular activities (yes/no)
9. `higher`: Desire to pursue higher education (yes/no)
10. `internet`: Internet access at home (yes/no)

#### Mathematical Model Formulation

$$P(\text{At Risk} \mid \mathbf{x}) = \sigma\left( \beta_0 + \sum_{i=1}^{10} \beta_i x_i \right) = \frac{1}{1 + e^{-(\beta_0 + \mathbf{w}^T \mathbf{x})}}$$

A calibrated decision threshold of $t = 0.45$ is selected (rather than $0.50$) to favor sensitivity (recall), ensuring failing students receive timely support.

#### Empirical Evaluation vs Dummy Baseline (79 Test Students)

| Evaluation Metric | Dummy Baseline (Majority Class) | Logistic Regression (Class-Weighted) | Absolute Delta |
| :--- | :--- | :--- | :--- |
| **Balanced Accuracy** | **50.00%** | **72.39%** | **+22.39%** |
| **F1-Score (At-Risk)** | **0.0000** | **0.6333** | **+0.6333** |
| **Recall (Sensitivity)** | **0.0% (0 / 26)** | **73.08% (19 / 26)** | **+73.08%** |
| **Precision** | **0.0%** | **55.88% (19 / 34)** | **+55.88%** |
| **ROC-AUC** | **0.5000** | **0.7565** | **+0.2565** |
| **PR-AUC** | **0.3291** | **0.6141** | **+0.2850** |
| **Brier Score** | **0.3291** | **0.2006** | **-0.1285 (Calibrated)** |

#### Confusion Matrix Breakdown
- **Logistic Regression ($t = 0.45$):**
  - True Negatives (Pass correctly identified): **38**
  - False Positives (Pass flagged for support): **15**
  - False Negatives (At-risk student missed): **7**
  - True Positives (At-risk correctly identified): **19**
- **Dummy Classifier:**
  - True Negatives: **53**
  - False Positives: **0**
  - False Negatives: **26** (100% of at-risk students missed)
  - True Positives: **0**

#### Key Risk Indicators & Odds Ratios ($e^\beta$)
1. **Past Class Failures (`failures`):** $\beta = +0.6279$, $\text{OR} = 1.87\times$ (Each prior failure nearly doubles the odds of academic failure).
2. **Ambition for Higher Education (`higher = yes`):** $\beta = -0.8174$, $\text{OR} = 0.44\times$ (Cuts odds of academic risk by $56\%$).
3. **Student Age (`age`):** $\beta = +0.3504$, $\text{OR} = 1.42\times$ (Older students in secondary cohorts face higher failure risk).
4. **School Absences (`absences`):** $\beta = +0.1070$, $\text{OR} = 1.11\times$ (Increases risk incrementally with missed sessions).
5. **Weekly Study Time (`studytime`):** $\beta = -0.0398$, $\text{OR} = 0.96\times$ (Higher study brackets reduce risk).

---

### 5. Architectural Separation of Models

The two models remain strictly independent:
- **No Data Merging:** The datasets originate from different target populations (synthetic/multivariate Kaggle records vs. Portuguese secondary schools), use different grading scales ($0–100$ vs. $0–20$ converted to binary pass/fail), and define distinct feature sets. Merging them would create severe data leakage and invalid surrogate mappings.
- **Independent Pipelines:** Each model has its own preprocessing, scaling, serialization, metadata, evaluation scripts, and dedicated API routes.
- **Transparent User Experience:** The UI maintains distinct pages for continuous score prediction (`/predict`) and early-warning screening (`/risk-assessment`), with contextual banners guiding users between them.

---

### 6. System Execution & Automation

The application includes an automated, rock-solid launcher script:
- `run.bat`: Automatically verifies Python (3.10+) and Node.js (18+) environments, checks and trains both model artifacts if missing, installs frontend dependencies, launches both FastAPI and Vite servers in separate windows, and opens the dashboard in the browser.

---

### 7. Limitations & Ethical Considerations

1. **Statistical Association vs. Causality:** Regression and logistic weights describe statistical associations within training samples; they do not establish causal intervention guarantees.
2. **Early Screening Purpose:** Model 2 is designed exclusively as an early screening tool to direct educational support, never as an automated academic gatekeeper or disciplinary instrument.
3. **Population Scope:** Model 2 reflects Portuguese secondary school structures; applying it to other institutional contexts requires local recalibration and re-estimation.

---

### 8. Additional 4-Feature Harmonized Model & Controlled Synthetic Study (`backend/experimental/`)

To empirically investigate whether synthetic observations below `55` improve low-score prediction without altering the production 8-feature model or raw datasets, an isolated 4-feature pipeline was implemented and evaluated:

- **Additional Dataset:** `data/raw/statistics_quest_student_scores.csv` (`400` deterministic synthetic grade-11 math profiles, `CC0-1.0`, seed `20241022`, containing `27` records `< 55`), split stratified (`80:20`, `random_state=42`) into `320` training and `80` held-out test records (`7,006` merged audit rows saved to `data/processed/student_scores_experimental_merged.csv`).
- **Four Harmonized Features:** `Previous_Scores` (`prior_score`), `Attendance` (`attendance_pct`), `Hours_Studied` (`study_hours_week`), and lossy binary `has_tutoring` (`Tutoring_Sessions > 0` / `tutoring == True`). Unavailable features (`Sleep_Hours`, `Extracurricular_Activities`, `Access_to_Resources`, `Parental_Involvement`) are strictly excluded rather than fabricated.
- **Controlled Empirical Finding:** Augmenting `5,284` Kaggle training rows with `320` Statistics Quest rows (`Model C`) degraded untouched Kaggle holdout accuracy relative to a Kaggle-only 4-feature baseline (`Model B`: `R² = 0.6653 -> 0.6045`, `MAE = 1.3052 -> 1.4927`) and degraded synthetic `<55` test error (`MAE = 10.5551 -> 12.3474` on `n=5`, minimum predicted score `62.88`) due to `Hours_Studied` covariate shift (`20.0` vs `4.81 hrs/week`) and incompatible factor slopes.
- **Full-Stack Delivery & Testing:** Exposed via 3 isolated routes (`GET /experimental/metadata`, `POST /experimental/predict`, `POST /experimental/random-profile`, bringing the API to `12` total routes across `21` Pydantic schemas and `12` `client.js` helpers), rendered in `Predict.jsx` via the **`Additional 4-Feature Model`** (`4-FEATURE` badge) toggle and `ExperimentalPredictorPanel.jsx` (`Additional 4-Feature Harmonized Model`, `MULTI-DATASET` badge) with `step={0.1}` sliders, **Reset**, **Generate Random** (non-leaking profile sampler), and **Dataset & Validation Note**. Verified via `backend/tests/test_experimental.py` (`5 passed`). See [`Dataset_Integration_Report.md`](Dataset_Integration_Report.md) for complete ablation tables.

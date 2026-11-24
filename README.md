# ScorePredict — Dual-Module Student Performance & Academic Risk Predictor

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=flat&logo=github)](https://github.com/aiyaniqbal/student-score-predictor)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.4%2B-F7931E?style=flat&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Public Repository:** [https://github.com/aiyaniqbal/student-score-predictor](https://github.com/aiyaniqbal/student-score-predictor)

An academic machine learning engineering application featuring two complementary, independently trained predictive modules:
1. **Model 1 (Score Prediction):** An 8-feature **Multiple Linear Regression** pipeline predicting continuous examination performance on a 0–100 scale using the Student Performance Factors dataset ($R^2 = 0.7515$, $\text{MAE} = 0.9097$ marks).
2. **Model 2 (Academic Risk Screening):** A class-weighted **Logistic Regression** early-warning classifier trained on the benchmark **UCI Student Performance (Mathematics)** dataset to identify students at risk of academic failure ($G3 < 10$) prior to examination cycles (Balanced Accuracy $= 72.39\%$, Recall $= 73.08\%$).

The project features reproducible preprocessing pipelines, unified scikit-learn transformers, a high-performance **FastAPI** backend, and an interactive **React** dashboard with exact mathematical factor contribution breakdowns, dynamic what-if analysis, odds-ratio risk indicators, and comprehensive exploratory analytics.

---

## 1. System Architecture: Dual Independent Modules

To solve the limitation where the primary dataset contains virtually zero failing students (mean = 67.24, std = 3.90), ScorePredict implements two separate, academically defensible models:

| Architectural Dimension | Model 1: Examination Score Prediction | Model 2: Academic Risk Screening |
| :--- | :--- | :--- |
| **Dataset Source** | Student Performance Factors (Kaggle) | UCI Student Performance — Mathematics (`student-mat.csv`) |
| **Dataset Size** | 6,606 cleaned records | 395 secondary school students |
| **Algorithm** | Multiple Linear Regression (Ordinary Least Squares) | Logistic Regression (`class_weight='balanced'`) |
| **Target Variable** | Continuous `Exam_Score` (0 to 100 marks) | Binary `at_risk` ($G3 < 10$ vs $G3 \ge 10$) |
| **Primary Metric** | $R^2 = 0.7515$, $\text{MAE} = 0.9097$ marks | Balanced Accuracy $= 72.39\%$, Recall $= 73.08\%$ |
| **Decision Rule** | Additive standardized feature weights | Calibrated probability threshold $t = 0.45$ |
| **Purpose** | Grade estimation & what-if factor simulation | Early-warning screening for academic intervention |

*Note: The two datasets are never merged. They reflect different populations, grading systems, and features.*

---

## 2. Model 1 Specification: 8-Feature Multiple Linear Regression

The score prediction model incorporates 8 relevant academic and lifestyle features:

| Feature Name | Column in Dataset | Input Type | Permissible Range / Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Study Hours** | `Hours_Studied` | Continuous (hrs/week) | 1.0 – 44.0 | Independent study hours per week |
| **Attendance** | `Attendance` | Continuous (%) | 60.0 – 100.0 | Classroom attendance percentage |
| **Previous Score** | `Previous_Scores` | Continuous (marks) | 50.0 – 100.0 | Score in previous examination |
| **Sleep Hours** | `Sleep_Hours` | Continuous (hrs/night) | 4.0 – 10.0 | Average sleep hours per night |
| **Tutoring Sessions** | `Tutoring_Sessions` | Discrete Integer | 0 – 8 sessions | Monthly academic tutoring sessions |
| **Extracurricular** | `Extracurricular_Activities` | Categorical | `Yes`, `No` | Active co-curricular involvement |
| **Access to Resources** | `Access_to_Resources` | Categorical | `Low`, `Medium`, `High` | Availability of educational materials |
| **Parental Involvement** | `Parental_Involvement` | Categorical | `Low`, `Medium`, `High` | Level of household academic engagement |

### Model 1 Evaluation vs Baseline
- **$R^2$ Score:** **0.7515** (vs 0.6584 on 5-feature baseline, +14.1% variance explained)
- **Mean Absolute Error (MAE):** **0.9097 marks** (vs 1.3242 marks baseline, -31.3% error reduction)
- **Root Mean Squared Error (RMSE):** **1.8127 marks** (vs 2.1255 marks baseline)
- **Mathematical Reconstruction:** $Baseline + \sum_{i=1}^8 \text{Contrib}_i \equiv \hat{y}$ verified to within 0.001 marks.

---

## 3. Model 2 Specification: Academic Risk Screening (UCI Mathematics)

Trained on 395 students with an empirical failure rate of 32.9% (130 failing, 265 passing). Internal period grades ($G1$ and $G2$) are strictly excluded to ensure genuine early-warning capability.

### 10 Pre-Examination Features
1. `age`: Student age (15 to 22 years)
2. `studytime`: Weekly study hours (1: <2h, 2: 2-5h, 3: 5-10h, 4: >10h)
3. `failures`: Past class failures (0, 1, 2, or 3+)
4. `absences`: Number of school absences (0 to 93)
5. `schoolsup`: Extra educational support from school (`no`, `yes`)
6. `famsup`: Family educational support (`no`, `yes`)
7. `paid`: Extra paid tutoring classes within course subjects (`no`, `yes`)
8. `activities`: Extracurricular activities (`no`, `yes`)
9. `higher`: Ambition to pursue higher education (`no`, `yes`)
10. `internet`: Internet access at home (`no`, `yes`)

### Model 2 Evaluation vs Dummy Baseline (79 Test Students)
- **Balanced Accuracy:** **72.39%** (vs 50.00% dummy baseline, +22.39%)
- **Recall (Sensitivity for At-Risk):** **73.08% (19 of 26 captured)** (vs 0.0% dummy baseline)
- **F1-Score:** **0.6333** (vs 0.0000 dummy baseline)
- **ROC-AUC / PR-AUC:** **0.7565 / 0.6141** (vs 0.5000 / 0.3291 dummy baseline)
- **Key Odds Ratios:**
  - Past Class Failures: $\text{OR} = 1.87\times$ (Each prior failure nearly doubles risk)
  - Higher Education Ambition: $\text{OR} = 0.44\times$ (Reduces risk by 56%)
  - Student Age: $\text{OR} = 1.42\times$ (Increases risk by 42% per year)

---

## 4. Quick Start & One-Click Launcher (Windows)

### Clone the Repository
```bash
git clone https://github.com/aiyaniqbal/student-score-predictor.git
cd student-score-predictor
```

### Option A: One-Click Launcher (Windows)
Double-click or run from PowerShell / Command Prompt:
```cmd
.\run.bat
```

What `run.bat` does automatically:
1. Verifies Python (3.10+) and Node.js (18+) in system PATH.
2. Checks for `backend/models/linear_model.pkl`. Automatically trains via `python -m backend.ml.train` if missing.
3. Checks for `backend/risk_model/models/academic_risk_model.pkl`. Automatically trains via `python -m backend.risk_model.train` if missing.
4. Checks `frontend/node_modules/`. Automatically runs `npm install` if missing.
5. Launches FastAPI backend on `http://127.0.0.1:8000`.
6. Launches React / Vite frontend on `http://localhost:5173`.
7. Opens `http://localhost:5173` automatically in your browser.

### Option B: Manual Startup

#### 1. Setup Backend
```bash
pip install -r backend/requirements.txt
python -m backend.ml.train
python -m backend.risk_model.train
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 5. API Endpoints

### Model 1: Score Prediction
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server status and score model status |
| `GET` | `/metadata` | 8-feature metadata, ranges, input defaults |
| `POST` | `/predict` | Predicts exam score, grouped factor contributions, what-if scenarios |
| `POST` | `/random-profile` | Samples an authentic 8-feature student profile |
| `GET` | `/insights` | Full dataset statistics, correlation matrix, regression weights, and risk analysis |

### Model 2: Academic Risk Screening
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/risk/health` | Risk model readiness and version |
| `GET` | `/risk/metadata` | UCI dataset metrics, evaluation results, odds ratios |
| `POST` | `/risk/predict` | Computes risk probability, classification, and recommended actions |
| `POST` | `/risk/random-profile` | Samples an authentic 10-feature profile from UCI dataset |

---

## 6. Project Structure

```
student-score-predictor/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI entry point
│   │   ├── routes.py              # Score and risk API routes
│   │   ├── schemas.py             # Pydantic data models
│   │   └── predictor.py           # Model 1 inference and feature contributions
│   ├── ml/
│   │   ├── preprocess.py          # Model 1 data cleaning and transformers
│   │   ├── train.py               # Model 1 training script
│   │   └── evaluate.py            # Model 1 evaluation metrics
│   ├── risk_model/
│   │   ├── preprocess.py          # Model 2 UCI preprocessing
│   │   ├── train.py               # Model 2 training & serialization
│   │   ├── evaluate.py            # Model 2 evaluation & dummy baseline
│   │   ├── predictor.py           # Model 2 inference & recommendation logic
│   │   └── models/
│   │       ├── academic_risk_model.pkl # Serialized risk pipeline
│   │       └── risk_metadata.json      # Evaluation metrics and odds ratios
│   ├── models/
│   │   ├── linear_model.pkl       # Serialized 8-feature MLR model
│   │   └── model_metadata.json    # Model 1 metadata and evaluation
│   └── requirements.txt
├── data/
│   ├── StudentPerformanceFactors.csv # Model 1 dataset (6,606 rows)
│   └── student-mat.csv               # Model 2 UCI dataset (395 rows)
├── docs/
│   └── project-report.md          # Comprehensive academic project report
├── frontend/
│   ├── src/
│   │   ├── api/client.js          # API client for both models
│   │   ├── components/            # Reusable UI components
│   │   │   ├── Navbar.jsx         # Responsive navigation with risk module
│   │   │   ├── ScoreGauge.jsx     # Gauge with descriptive score bands
│   │   │   ├── FactorChart.jsx    # Diverging contribution bar chart
│   │   │   ├── SliderInput.jsx    # Synchronized slider controls
│   │   │   ├── WhatIfInsights.jsx # What-if scenario cards
│   │   │   └── ErrorBoundary.jsx  # Graceful UI error boundary
│   │   └── pages/
│   │       ├── Home.jsx           # Landing overview
│   │       ├── Predict.jsx        # Model 1 score predictor
│   │       ├── RiskAssessment.jsx # Model 2 academic risk screening
│   │       ├── Insights.jsx       # Comprehensive analytics for both models
│   │       └── About.jsx          # Documentation and methodology
│   └── package.json
├── run.bat                        # One-click Windows startup script
├── LICENSE                        # MIT License
└── README.md
```

---

## 7. Limitations & Ethical Considerations

1. **Statistical Association vs Causality:** Regression and logistic coefficients describe associations observed within training datasets and do not guarantee causal impact.
2. **Early Screening Policy:** The Academic Risk module is intended strictly as a decision-support indicator to route academic support and tutoring, never as an automated grading or punitive barrier.
3. **Generalization:** Models are calibrated on their respective training populations; deployment in new academic environments requires institutional recalibration.

---

## 8. License

This project is licensed under the [MIT License](LICENSE).

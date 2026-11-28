# Dataset Integration & Experimental Evaluation Report
## Controlled Synthetic Data Augmentation Investigation (`ScorePredict AI`)

---

## 1. Project Objective

Investigate whether augmenting the cleaned ScorePredict examination dataset (`StudentPerformanceFactors.csv`, minimum `Exam_Score = 55`) with compatible synthetic student observations from **Statistics Quest** (`student_scores`, containing `27` observations below `55`) improves Multiple Linear Regression predictions across a broader score range—particularly examination marks below `55`—while preserving the production eight-feature pipeline completely untouched.

---

## 2. Original Dataset Information (`StudentPerformanceFactors.csv`)

- **Local Path:** `data/StudentPerformanceFactors.csv` (unmodified)
- **Origin:** Student Performance Factors (Kaggle, Lai Nguyen) — synthetic/benchmark multivariate educational profiles
- **Raw Records:** `6,607` rows × `20` columns
- **Cleaned Usable Records:** `6,606` (row index `1525` excluded due to invalid `Exam_Score = 101 > 100`)
- **Cleaned `Exam_Score` Range:** Minimum `55.0`, Maximum `100.0`, Mean `67.23`, Standard Deviation `3.87`
- **Observations Below 55:** **`0`**
- **Assigned Provenance Label:** `kaggle_student_performance_factors_synthetic` (`KAG_00001` through `KAG_06606`)

*Note: These records represent benchmark/synthetic educational profiles and are not presented as verified institutional student records.*

---

## 3. Statistics Quest Dataset Information (`statistics_quest_student_scores.csv`)

- **Download Source:** `https://formulaquest.net/statistics/api/datasets/student_scores/csv`
- **Web Page:** `https://formulaquest.net/statistics/datasets/student_scores`
- **Local Unmodified Copy:** `data/raw/statistics_quest_student_scores.csv`
- **Total Records & Columns:** `400` rows × `7` columns (`student_id`, `school_type`, `prior_score`, `study_hours_week`, `attendance_pct`, `tutoring`, `exam_score`)
- **Student IDs:** `ST001` through `ST400` -> Assigned merged IDs `SQ_ST001` through `SQ_ST400`
- **Assigned Provenance Label:** `statistics_quest_synthetic`
- **Statistical Summary:**
  - `prior_score` (`0–100`): Mean `69.382`, SD `12.620`, Range `29–100`
  - `study_hours_week` (`hours/week`): Mean `4.814`, SD `2.611`, Range `0.5–17.2`
  - `attendance_pct` (`%`): Mean `91.571`, SD `6.073`, Range `60.8–99.8`
  - `tutoring`: Boolean (`False`: `284`, `True`: `116`)
  - `exam_score` (`0–100`): Min `39.0`, Max `100.0`, Mean `70.862`, SD `11.141`
  - **Scores Below 55:** **`27` records (`6.75%`)**; Below 50: **`12` records (`3.00%`)**

---

## 4. Source Provenance, Licence, and Generation Formula

- **Population Context:** Fictional grade-11 mathematics students in the *Al Waha Learning District*.
- **Licence:** **CC0-1.0** (Public Domain synthetic data generated deterministically with random seed `20241022`).
- **Documented Generating Process:**
  - Prior score sampled from bounded Normal(`68`, `13`) (`20–100` with school-type shifts).
  - Study hours follow a Gamma distribution rising slightly with prior score; attendance follows a Beta distribution (median ~`92%`).
  - Tutoring is confounded with prior score: assigned via `logistic(-0.9 - 0.09 * (prior - 68))`, so lower-scoring students are much more likely to receive tutoring (tutored `prior_score` mean `60.46` vs untutored `73.03`, reversing the naive bivariate association: tutored exam mean `67.34` vs untutored `72.30`).
  - Final score generated via:
    $$\text{Exam} = 22 + 0.6 \cdot \text{prior} + 1.0 \cdot \text{hours} + 0.25 \cdot (\text{attendance} - 90) + 4 \cdot \text{tutoring} + \text{school effect} + \mathcal{N}(0, 7)$$
    rounded and clamped to `0–100`.

---

## 5. Raw Record Counts & Merged Audit File

- **Processed Audit File:** `data/processed/student_scores_experimental_merged.csv`
- **Columns:** `record_id`, `data_source`, `Previous_Scores`, `Attendance`, `Hours_Studied`, `has_tutoring`, `Exam_Score`, `split_role`
- **Total Records:** `6,606` (`original Kaggle cleaned`) + `400` (`Statistics Quest`) = **`7,006` records**

---

## 6. Data Cleaning Procedure

- **Kaggle Source:** Applied exact production validation mask (`0 <= Exam_Score <= 100`, non-negative numerical hours/tutoring, valid percentages and category labels), pruning only row `1525` (`Exam_Score = 101`).
- **Statistics Quest Source:** Verified `0 <= exam_score <= 100`, `0 <= prior_score <= 100`, `0 <= attendance_pct <= 100`, `study_hours_week >= 0`, and boolean `tutoring`. All `400` records passed cleanly (`0` removed).

---

## 7. Duplicate and Missing-Value Checks

| Dataset | Initial Rows | Removed | Clean Rows | Missing Values (Mapped Cols) | Full Duplicates | Duplicate IDs |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Kaggle Student Performance Factors** | `6,607` | `1` | `6,606` | `0` | `0` | `N/A` (generated unique `KAG_00001..06606`) |
| **Statistics Quest (`student_scores`)** | `400` | `0` | `400` | `0` | `0` | `0` (`SQ_ST001..SQ_ST400`) |
| **Merged Experimental Audit CSV** | `7,006` | `0` | `7,006` | `0` | `0` | `0` |

---

## 8. Feature Mapping

| Canonical Experimental Feature | Kaggle Mapping | Statistics Quest Mapping |
| :--- | :--- | :--- |
| **`Previous_Scores`** | `Previous_Scores` (`0–100`) | `prior_score` (`0–100`) |
| **`Attendance`** | `Attendance` (`0–100%`) | `attendance_pct` (`0–100%`) |
| **`Hours_Studied`** | `Hours_Studied` (`hrs/week`) | `study_hours_week` (`hours/week`) |
| **`has_tutoring`** | `1` if `Tutoring_Sessions > 0` else `0` | `1` if `tutoring == True` else `0` |
| **`Exam_Score`** *(Target)* | `Exam_Score` (`0–100`) | `exam_score` (`0–100`) |

---

## 9. Unit Compatibility

- `Previous_Scores` & `prior_score`: Both integer marks on a `0–100` examination scale (`1:1`).
- `Attendance` & `attendance_pct`: Both attendance percentages on `0–100%` (`1:1`).
- `Hours_Studied` & `study_hours_week`: Both represent weekly study hours (`hours/week`). No `× 7` conversion is applied.

---

## 10. Feature Semantic Limitations & Covariate Shift

Even with matching units, the two feature distributions differ markedly:
1. **Study Hours Covariate Shift:** Kaggle `Hours_Studied` spans `1.0–44.0 hrs/week` (mean `20.01`, SD `5.97`), whereas Statistics Quest `study_hours_week` measures self-reported single-subject mathematics study spanning `0.5–17.2 hrs/week` (mean `4.814`, SD `2.611`). Raw distributions were **not** artificially rescaled to force alignment.
2. **Examination Context:** Statistics Quest `prior_score` reflects prior-year grade-11 mathematics marks (`29–100`, mean `69.38`); Kaggle `Previous_Scores` spans `50–100` (mean `75.07`).
3. **Conflicting Underlying Relationships:** In Statistics Quest, `exam_score` depends heavily on `prior_score` (`+0.6/pt`) and `study_hours_week` (`+1.0/hr`), whereas Kaggle weights `Attendance` (`+2.29` SD weight) and `Hours_Studied` (`+1.74` SD weight) strongly with weaker `Previous_Scores` weight (`+0.69` SD weight).

---

## 11. Binary Tutoring Harmonization

Direct mapping `tutoring -> Tutoring_Sessions` is **not defensible**: Statistics Quest `tutoring` is binary (`True`/`False`) with no session count, whereas Kaggle `Tutoring_Sessions` measures monthly sessions (`0`–`8`). Mapping `True -> 1` or conditional mean would invent unknown frequency counts. Instead, binary coarsening into `has_tutoring` (`0`/`1`) preserves zero fabrication while intentionally discarding monthly session intensity (`1..8` sessions collapsed to `1`).

---

## 12. Features Excluded from the Experimental Model

The following four production features do not exist in Statistics Quest and were strictly excluded (never imputed or invented):
- `Sleep_Hours`
- `Extracurricular_Activities`
- `Access_to_Resources`
- `Parental_Involvement`

Additionally, provenance metadata (`record_id`, `data_source`, `split_role`) is excluded from all prediction inputs.

---

## 13. Train-Test Split Strategy

- **Kaggle Split (Identical to Production Baseline):** `train_test_split(..., test_size=0.2, random_state=42)` yielding **`5,284` train** and **`1,322` untouched holdout test** records. Verified programmatically to match production `X_test` membership bit-for-bit.
- **Statistics Quest Split (Independent Stratified Split):** `train_test_split(..., test_size=0.2, random_state=42, stratify=(Exam_Score < 55))` yielding **`320` train** (`22` below 55) and **`80` untouched holdout test** (`5` below 55).
- **Combined Main Experimental Split (`Model C`):** `5,284` Kaggle train + `320` SQ train = **`5,604` training rows**. Holdout sets remain strictly separate (`1,322` Kaggle test and `80` SQ test).

---

## 14. Prevention of Data Leakage

1. Scalers (`StandardScaler`) inside the Scikit-learn `Pipeline` are fit strictly on the active training dataframe (`X_train`)—never on test splits or combined audit tables.
2. Statistics Quest `80` holdout rows never enter training, preprocessing, feature selection, or the `100`-row sampling pool.
3. All `input_defaults` and `feature_ranges` in `experimental_metadata.json` derive strictly from the `5,604` `Model C` training set.
4. No post-hoc evaluation clipping is applied; raw predictions are used for all metrics.

---

## 15. 100-Record vs. 320-Record Augmentation (`Model D` vs. `Model C`)

For `Model D`, `100` rows were sampled deterministically without replacement (`random_state=42`, stratified on `Exam_Score < 55`) strictly from the `320` Statistics Quest training pool (`7` records below `55`, `93` at `>= 55`), combined with `5,284` Kaggle training records (`5,384` total). As shown in Section 19–21 below, adding `320` synthetic rows hurt Kaggle test performance more (`R²` dropped `-0.0608`, `MAE` worsened `+0.1875`) than adding `100` rows (`R²` dropped `-0.0090`, `MAE` worsened `+0.0294`), demonstrating that increasing mismatched synthetic volume worsened source-domain fit without enabling low-score calibration.

---

## 16. Three-Feature vs. Four-Feature Tutoring Ablation

Comparing `Model C` (4 features with `has_tutoring`) against the **3-feature ablation** (`Previous_Scores`, `Attendance`, `Hours_Studied` on the identical `5,604` training rows) yielded nearly identical metrics (`R² = 0.6045` vs. `0.6032` on Kaggle; `0.0201` vs. `0.0237` on SQ) because Kaggle's positive tutoring lift conflicts with Statistics Quest's negative observational confounding (`coef = +0.0906`). Thus, binary `has_tutoring` adds virtually negligible predictive value under pooled linear fitting.

---

## 17. Model Configurations

All experimental models use `ColumnTransformer([('numeric', StandardScaler(), numeric_cols), ('binary', 'passthrough', ['has_tutoring'])])` (omitting `'binary'` for the 3-feature ablation) followed by `sklearn.linear_model.LinearRegression()`.
Main artifact (`Model C`): `backend/experimental/models/experimental_linear_model.pkl` (`Intercept = 67.4103`, coefficients: `Previous_Scores = +0.9281`, `Attendance = +2.6003`, `Hours_Studied = +1.3155`, `has_tutoring = +0.0906`).

---

## 18. Evaluation Metrics & Formulas

Evaluated on raw unclipped model outputs using Mean Absolute Error (`MAE`), Mean Squared Error (`MSE`), Root Mean Squared Error (`RMSE`), and Coefficient of Determination (`R²`, variance explained—not prediction accuracy).

---

## 19. Original Kaggle Test Set Performance (`n = 1,322` untouched)

| Model | Features | Train Rows | MAE | MSE | RMSE | R² | Δ MAE vs Model B | Δ R² vs Model B |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Model A: Production 8-Feature** | 8 | 5,284 KAG | **0.9097** | **3.2857** | **1.8127** | **0.7515** | — | — |
| **Model B: Kaggle 4-Feature** | 4 | 5,284 KAG | `1.3052` | `4.4262` | `2.1038` | `0.6653` | `0.0000` | `0.0000` |
| **Model D: 100-SQ Augmented** | 4 | 5,284+100 | `1.3346` | `4.5451` | `2.1319` | `0.6563` | `+0.0294` *(worse)* | `-0.0090` *(worse)* |
| **Model C: 320-SQ Augmented** | 4 | 5,284+320 | `1.4927` | `5.2302` | `2.2870` | `0.6045` | `+0.1875` *(worse)* | `-0.0608` *(worse)* |
| **3-Feature Tutoring Ablation** | 3 | 5,284+320 | `1.4970` | `5.2478` | `2.2908` | `0.6032` | `+0.1918` *(worse)* | `-0.0621` *(worse)* |

*5-Fold CV R² on training splits:* Model B `0.5690 (± 0.0310)`, Model D `0.4973 (± 0.0579)`, Model C `0.3777 (± 0.0283)`.

---

## 20. Statistics Quest Test Set Performance (`n = 80` held-out synthetic)

| Model | MAE | MSE | RMSE | R² | Pred Range `[min, max]` | Mean Error |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Model B (Kaggle-only 4F)** | `9.6923` | `146.6260` | `12.1089` | `-0.2006` | `[60.45, 68.69]` | `-5.8367` |
| **Model D (100-SQ Augmented)** | `9.4156` | `136.0985` | `11.6661` | `-0.1144` | `[61.34, 69.32]` | `-4.9875` |
| **Model C (320-SQ Augmented)** | `8.9618` | `119.6791` | `10.9398` | `+0.0201` | `[62.88, 70.67]` | `-3.4748` |
| **3-Feature Tutoring Ablation** | `8.9421` | `119.2354` | `10.9195` | `+0.0237` | `[62.93, 70.63]` | `-3.4494` |

Notice that while adding SQ rows reduced error on the synthetic SQ holdout relative to Kaggle-only Model B, **`R² = 0.0201`** indicates almost zero explanatory fit on SQ (compared to SQ's actual generating equation weights), because `94.3%` of pooled training weight (`5,284 / 5,604`) still comes from Kaggle's much weaker `Previous_Scores` relationship!

---

## 21. Low-Score (`Below 55`) Evaluation & Source Counts

### Records Below 55 by Source
- **`original_kaggle` (`StudentPerformanceFactors.csv`):** Total `0`, Train `0`, Test `0`.
- **`statistics_quest_synthetic`:** Total `27`, Train (320 split) `22`, Ablation Sample (100 split) `7`, Held-out Test (80 split) **`5`**.

### Score-Range Breakdown on Statistics Quest Holdout (`n = 80`, Model C vs. Model B)

| Score Band | Count | Model B MAE / RMSE | Model C MAE / RMSE | Observation |
| :--- | :---: | :---: | :---: | :--- |
| **Below 55** *(synthetic only)* | `5` | `10.5551` / `10.6496` | **`12.3474` / `12.4388`** | **Model C performed WORSE on `<55`** (overpredicted by `+12.35` marks; min prediction `62.88`)! |
| **55–64** | `23` | `4.4133` / `5.3952` | `6.3456` / `7.1855` | Worse on `55–64` too (`mean error = +6.35`) |
| **65–74** | `22` | `5.3213` / `6.1481` | `3.8074` / `4.3313` | Improved near center (`65–74`) |
| **75–84** | `23` | `13.6737` / `13.9468` | `11.1288` / `11.4908` | Smaller underprediction error |
| **85–100** | `7` | `27.0764` / `27.2244` | `24.2184` / `24.3885` | Severe underprediction across all 4F models |

*(Note: Kaggle test `85–100` band contains only `n = 4` records and is flagged unreliable; Kaggle `below_55` contains `n = 0` records.)*

**Critical Honest Finding:** Because `0` genuine real-world `<55` observations exist in Kaggle, **real-world low-score model accuracy remains completely unverified**. Furthermore, even on the `5` synthetic SQ test records `<55`, pooling `320` SQ rows with `5,284` Kaggle rows **degraded** `<55` MAE (`10.56 -> 12.35`) because SQ's higher overall mean (`70.86` vs `67.23`) and `Hours_Studied` shift lifted the global intercept (`67.41`) and compressed predicted outputs (`62.88–70.67`).

---

## 22. Model Limitations

1. **Neither dataset establishes real-world institutional generalization**—Statistics Quest is explicitly synthetic (`CC0-1.0`, seed `20241022`), and Kaggle scores cluster tightly above `55`.
2. **Covariate Shift & Incompatible Slopes:** Pooling two differently generated datasets under one unweighted linear hyperplane forces a compromise that degrades original-domain accuracy (`R² 0.6653 -> 0.6045`) without fitting the second domain (`SQ R² = 0.0201`).
3. **Zero Proven `<55` Improvement:** Neither `100`-record nor `320`-record synthetic augmentation enabled predictions below `55` (`Model C` min SQ test prediction = `62.88`).
4. **Loss of Feature Granularity:** Omitting 4 production inputs (`Sleep_Hours`, `Extracurricular`, `Resources`, `Parental`) and coarsening `Tutoring_Sessions` drops baseline Kaggle `R²` from `0.7515` (`Model A`) to `0.6653` (`Model B`).

---

## 23. Production vs. Additional 4-Feature UI & API Architecture

- **Standard 8-Feature Model (`/predict`, `/metadata`, `/random-profile`):** Uses `backend/models/linear_model.pkl`, completely unmodified (`R² = 0.7515`, `MAE = 0.9097`). Default selection (`Standard 8-Feature Model`) in `Predict.jsx`.
- **Academic Risk Classifier (`/risk/*`):** Uses `backend/risk_model/models/academic_risk_model.pkl` (UCI `student-mat.csv`), completely unmodified.
- **Additional 4-Feature Harmonized Model (`/experimental/metadata`, `/experimental/predict`, `/experimental/random-profile`):** Uses `backend/experimental/models/experimental_linear_model.pkl` isolated inside `Predict.jsx` via the **`Additional 4-Feature Model`** (`4-FEATURE` badge) switcher button, rendering `frontend/src/components/ExperimentalPredictorPanel.jsx` (`Additional 4-Feature Harmonized Model`, `MULTI-DATASET` badge):
  - **`Generate Random` & `Reset` Controls:** `Reset` restores `5,604`-row training medians/modes; `Generate Random` invokes `fetchExperimentalRandomProfile()` (`POST /experimental/random-profile` -> `ExperimentalPredictor.sample_random_profile()` -> `ExperimentalRandomProfileResponse`), returning only `{Previous_Scores, Attendance, Hours_Studied, has_tutoring}` without exposing `Exam_Score` or split columns.
  - **Slider Precision:** `Attendance` and `Hours_Studied` sliders use `step={0.1}` so sampled 1-decimal synthetic records render accurately without rounding drift, paired with a binary `Tutoring` Yes/No toggle, Raw Model Output display, `[0, 100]` clipping notice, and the **`Dataset & Validation Note`**.

---

## 24. Reproducibility Instructions

```bash
# Run full 4-feature data merge, training, ablation, and diagnostics
python -m backend.experimental.train

# Verify automated dataset, split, ML, schema, and API tests (5 passed)
python -m pytest backend/tests/test_experimental.py -v
```

---

## 25. Final Conclusions

This controlled experiment cleanly answers the research question with negative-result scientific rigor: **augmenting `5,284` Kaggle records with `100` or `320` Statistics Quest synthetic records does NOT improve score prediction below `55` marks, and measurably degrades untouched Kaggle test accuracy (`MAE` worsens `+0.1875`, `R²` drops `-0.0608`).** Covariate shift in `Hours_Studied` (`20.0` vs `4.81 hrs/week`), differing feature-target coefficients, and synthetic data dominance by `5,284` Kaggle rows prevent a simple pooled linear regression from calibrating to `<55` targets. Preserving the **Standard 8-Feature Model (`Model A`, `R² = 0.7515`)** alongside the independent **UCI Academic Risk Detection module**—while exposing the **4-feature pipeline (`Model C`)** under **`Additional 4-Feature Model`** with transparent synthetic caveats and a non-leaking **Generate Random** sampler—represents the scientifically sound engineering conclusion.

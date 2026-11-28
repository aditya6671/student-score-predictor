import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Database,
  TrendingUp,
  AlertTriangle,
  Layers,
  Activity,
  GitCompare,
  Compass,
  ShieldAlert
} from 'lucide-react';
import { fetchInsights, fetchMetadata, fetchExperimentalMetadata } from '../api/client';
import StatCard from '../components/StatCard';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function Insights() {
  const [data, setData] = useState(null);
  const [primaryMeta, setPrimaryMeta] = useState(null);
  const [expMeta, setExpMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      fetchInsights(),
      fetchMetadata().catch(() => null),
      fetchExperimentalMetadata().catch(() => null)
    ])
      .then(([insightsRes, metaRes, expRes]) => {
        setData(insightsRes);
        setPrimaryMeta(metaRes);
        setExpMeta(expRes);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load insights data');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '60px 0' }}>
        <LoadingState message="Calculating dataset statistics and rendering analytics..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Analytics Unavailable"
        message={error || 'Unable to retrieve insights from backend.'}
        onRetry={loadData}
      />
    );
  }

  const dataset_overview = data.dataset_overview || {};
  const model_performance = data.model_performance || {};
  const model_comparison = data.model_comparison || {};
  const high_score_analysis = data.high_score_analysis || {};
  const score_distribution = data.score_distribution || [];
  const correlation_matrix = data.correlation_matrix || [];
  const bivariate_relationships = data.bivariate_relationships || {};
  const regression_coefficients = data.regression_coefficients || [];
  const model_limitations = data.model_limitations || [];
  const academic_risk_analysis = data.academic_risk_analysis || null;

  const examCorrelations = correlation_matrix
    .filter((c) => c && c.feature_y === 'Exam_Score' && c.feature_x !== 'Exam_Score')
    .map((c) => ({
      name: (c.feature_x || '').replace(/_/g, ' '),
      correlation: c.correlation || 0
    }))
    .sort((a, b) => b.correlation - a.correlation);

  const baselineModel = model_comparison.baseline_5_features || {};
  const prodModel = model_comparison.production_8_features || {};

  const baseR2 = baselineModel.r2_score ?? 0.6584;
  const prodR2 = prodModel.r2_score ?? model_performance.r2_score ?? 0.7515;
  const r2Delta = ((prodR2 - baseR2) * 100).toFixed(2);

  const baseMae = baselineModel.mae ?? 1.3242;
  const prodMae = prodModel.mae ?? model_performance.mae ?? 0.9097;
  const maeDelta = (prodMae - baseMae).toFixed(4);

  const baseRmse = baselineModel.rmse ?? 2.1255;
  const prodRmse = prodModel.rmse ?? model_performance.rmse ?? 1.8127;
  const rmseDelta = (prodRmse - baseRmse).toFixed(4);
  const prodMse = prodModel.mse ?? model_performance.mse ?? 3.2857;
  const prodCvR2 = prodModel.cv_r2_mean ?? model_performance.cv_r2_mean ?? 0.6563;
  const prodCvStd = prodModel.cv_r2_std ?? model_performance.cv_r2_std ?? 0.0646;
  const baseCvR2 = baselineModel.cv_r2_mean ?? 0.5673;

  const expKagMetrics = expMeta?.evaluation_metrics?.kaggle_holdout;
  const expCvR2 = expMeta?.evaluation_metrics?.cv_r2_mean;
  const regIntercept = primaryMeta?.intercept ?? 64.6322;
  const regCoefs = primaryMeta?.coefficients || {};
  const scalerMeans = primaryMeta?.scaler_params?.mean || [20.0091, 79.9951, 75.0343, 7.0221, 1.4911];
  const scalerScales = primaryMeta?.scaler_params?.scale || [5.9672, 11.5332, 14.3632, 1.4698, 1.2326];

  const numericalEquationTerms = [
    { key: 'Hours_Studied', label: 'Hours Studied', coef: regCoefs.Hours_Studied ?? 1.7417, mean: scalerMeans[0], scale: scalerScales[0], unit: 'hrs/wk' },
    { key: 'Attendance', label: 'Attendance', coef: regCoefs.Attendance ?? 2.2908, mean: scalerMeans[1], scale: scalerScales[1], unit: '%' },
    { key: 'Previous_Scores', label: 'Previous Scores', coef: regCoefs.Previous_Scores ?? 0.6889, mean: scalerMeans[2], scale: scalerScales[2], unit: 'pts' },
    { key: 'Sleep_Hours', label: 'Sleep Hours', coef: regCoefs.Sleep_Hours ?? -0.0131, mean: scalerMeans[3], scale: scalerScales[3], unit: 'hrs/night' },
    { key: 'Tutoring_Sessions', label: 'Tutoring Sessions', coef: regCoefs.Tutoring_Sessions ?? 0.6002, mean: scalerMeans[4], scale: scalerScales[4], unit: 'sessions/mo' }
  ].map((term) => ({
    ...term,
    rawSlope: term.coef / term.scale
  }));

  const categoricalEquationTerms = [
    { key: 'Extracurricular_Activities_Yes', label: 'Extracurricular = Yes', coef: regCoefs.Extracurricular_Activities_Yes ?? 0.5816 },
    { key: 'Access_to_Resources_Medium', label: 'Resources = Medium', coef: regCoefs.Access_to_Resources_Medium ?? 1.1323 },
    { key: 'Access_to_Resources_High', label: 'Resources = High', coef: regCoefs.Access_to_Resources_High ?? 2.1027 },
    { key: 'Parental_Involvement_Medium', label: 'Parental Inv. = Medium', coef: regCoefs.Parental_Involvement_Medium ?? 0.9679 },
    { key: 'Parental_Involvement_High', label: 'Parental Inv. = High', coef: regCoefs.Parental_Involvement_High ?? 2.0410 }
  ];

  const rawIntercept = numericalEquationTerms.reduce(
    (acc, t) => acc - (t.coef * t.mean) / t.scale,
    regIntercept
  );

  const renderMathTerm = (coef, symbolNode, key) => {
    const isNeg = coef < 0;
    return (
      <span
        key={key}
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          gap: '4px',
          padding: '3px 8px',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '6px',
          whiteSpace: 'nowrap'
        }}
      >
        <span style={{ fontWeight: 700, color: isNeg ? 'var(--color-status-atrisk-text)' : 'var(--color-primary)' }}>
          {isNeg ? '−' : '+'} {Math.abs(coef).toFixed(4)}
        </span>
        <span style={{ color: 'var(--color-muted-text)' }}>&times;</span>
        <span style={{ color: 'var(--color-main-text)', fontWeight: 500 }}>
          {symbolNode}
        </span>
      </span>
    );
  };

  const riskEval = academic_risk_analysis?.evaluation?.logistic_regression;
  const dummyEval = academic_risk_analysis?.evaluation?.dummy_baseline;
  const riskDataset = academic_risk_analysis?.dataset;
  const riskImpacts = academic_risk_analysis?.feature_impacts || [];

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <span
            className="badge badge-neutral"
            style={{
              backgroundColor: 'var(--color-primary-tint)',
              color: 'var(--color-primary)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.03em'
            }}
          >
            CORE MODEL: MULTIPLE LINEAR REGRESSION
          </span>
          <span className="badge badge-strong" style={{ fontSize: '11px', fontWeight: 700 }}>
            Primary Test R² = {prodR2.toFixed(4)} | MAE = {prodMae.toFixed(4)} pts
          </span>
          <span className="badge badge-ontrack" style={{ fontSize: '11px', fontWeight: 600 }}>
            Secondary Tag: Risk Screening (Experimental Feature)
          </span>
        </div>
        <h1 style={{ fontSize: '32px', lineHeight: '38px', marginBottom: '8px' }}>
          Multiple Linear Regression &amp; Model Insights
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--color-muted-text)', maxWidth: '820px' }}>
          Deep-dive statistical analytics centered on our primary eight-feature <strong>Multiple Linear Regression</strong> score predictor ({(dataset_overview.cleaned_records || 6606).toLocaleString()} cleaned Kaggle profiles), followed by baseline regression comparisons and the experimental UCI Academic Risk screening module.
        </p>
      </div>

      <section style={{ marginBottom: '36px' }}>
        <div
          className="card"
          style={{
            borderTop: '4px solid var(--color-primary)',
            padding: '24px'
          }}
        >
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px'
          }}>
            <div>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--color-primary)'
              }}>
                Primary Project Architecture • Ordinary Least Squares
              </span>
              <h2 style={{ fontSize: '20px', fontWeight: 700, marginTop: '4px' }}>
                8-Feature Multiple Linear Regression Performance
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
                Trained on {(dataset_overview.training_samples || 5284).toLocaleString()} profiles and evaluated on {(dataset_overview.testing_samples || 1322).toLocaleString()} unseen holdout records using <code>StandardScaler</code> + <code>OneHotEncoder</code> inside a Scikit-learn Pipeline.
              </p>
            </div>
            <span className="badge badge-strong" style={{ fontWeight: 700 }}>
              Primary Production Model
            </span>
          </div>

          <div className="grid-4" style={{ marginBottom: '20px' }}>
            <StatCard
              label="Test R² Score"
              value={prodR2.toFixed(4)}
              subtext={`${(prodR2 * 100).toFixed(2)}% variance explained (+${r2Delta}% vs 5F)`}
            />
            <StatCard
              label="Mean Absolute Error"
              value={`${prodMae.toFixed(4)} pts`}
              subtext={`MSE = ${prodMse.toFixed(4)} (-31.3% vs 5F)`}
            />
            <StatCard
              label="Root Mean Squared Error"
              value={`${prodRmse.toFixed(4)} pts`}
              subtext={`${rmseDelta} pts reduction vs baseline`}
            />
            <StatCard
              label="5-Fold CV R² Mean"
              value={prodCvR2.toFixed(4)}
              subtext={`Std = +/- ${prodCvStd.toFixed(4)} across 5 folds`}
            />
          </div>

          <div style={{
            backgroundColor: 'var(--color-page-bg)',
            border: '1px solid var(--color-border)',
            borderLeft: '3px solid var(--color-primary)',
            borderRadius: 'var(--radius-control)',
            padding: '18px 20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                  Complete Multiple Linear Regression Equation
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-muted-text)' }}>
                  General Formula: <span style={{ fontFamily: 'Georgia, Cambria, serif', fontStyle: 'italic' }}>&#375; = &beta;<sub>0</sub> + &Sigma;<sub>j=1..5</sub> &beta;<sub>j</sub> &middot; z<sub>j</sub> + &Sigma;<sub>k=1..5</sub> &gamma;<sub>k</sub> &middot; I<sub>k</sub></span>, where <span style={{ fontFamily: 'Georgia, Cambria, serif', fontStyle: 'italic' }}>z<sub>j</sub> = (x<sub>j</sub> &minus; &mu;<sub>j</sub>) / &sigma;<sub>j</sub></span>
                </div>
              </div>
              <span className="badge badge-neutral" style={{ fontSize: '11px', fontWeight: 600 }}>
                10 Fitted Parameters + Intercept
              </span>
            </div>

            <div style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '14px'
            }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-muted-text)', marginBottom: '10px' }}>
                1. Full Fitted Standardized Equation (Z-Score Space)
              </div>

              <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'Georgia, Cambria, serif', fontStyle: 'italic', fontSize: '16px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                    &#375; (Exam Score) =
                  </span>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-primary-tint)',
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    fontSize: '14px'
                  }}>
                    {regIntercept.toFixed(4)}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-muted-text)' }}>
                    (Baseline Intercept &beta;<sub>0</sub> when inputs equal training means &amp; reference categories No / Low)
                  </span>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', marginBottom: '6px' }}>
                    Standardized Numerical Terms:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {numericalEquationTerms.map((t) =>
                      renderMathTerm(
                        t.coef,
                        <span>
                          <em style={{ fontFamily: 'Georgia, Cambria, serif' }}>z</em>({t.label})
                        </span>,
                        `std-${t.key}`
                      )
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', marginBottom: '6px' }}>
                    One-Hot Categorical Indicator Terms (drop=&apos;first&apos;):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {categoricalEquationTerms.map((t) =>
                      renderMathTerm(
                        t.coef,
                        <span>
                          <em style={{ fontFamily: 'Georgia, Cambria, serif' }}>I</em>({t.label})
                        </span>,
                        `cat-${t.key}`
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '12px' }}>
              <div style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '14px'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-muted-text)', marginBottom: '8px' }}>
                  2. Training Standardization Terms (z = (x &minus; &mu;) / &sigma;)
                </div>
                <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                  {numericalEquationTerms.map((t) => (
                    <div key={`zdef-${t.key}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', borderBottom: '1px dashed var(--color-border)', paddingBottom: '4px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-main-text)' }}>
                        <em style={{ fontFamily: 'Georgia, Cambria, serif' }}>z</em>({t.label})
                      </span>
                      <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', color: 'var(--color-muted-text)' }}>
                        (x &minus; {t.mean.toFixed(2)}) / {t.scale.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '14px'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-muted-text)', marginBottom: '8px' }}>
                  3. Expanded Unstandardized Equation (Direct Raw Units)
                </div>
                <div className="tabular-nums" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '12px', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--color-main-text)' }}>
                    &#375; = {rawIntercept.toFixed(4)}
                  </span>
                  {numericalEquationTerms.map((t) =>
                    renderMathTerm(t.rawSlope, <span>{t.label}</span>, `raw-${t.key}`)
                  )}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted-text)', marginTop: '4px' }}>
                    + Categorical shifts ({categoricalEquationTerms.map((t) => `${t.label} +${t.coef.toFixed(4)}`).join('; ')}). Every predicted score decomposes cleanly on <code>/predict</code> via Baseline ({regIntercept.toFixed(2)}) + 8 Feature Contributions.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Database size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Dataset Provenance &amp; Preprocessing (Linear Regression Dataset)</h2>
        </div>
        <div className="grid-4">
          <StatCard
            label="Initial Records"
            value={(dataset_overview.total_records || 6607).toLocaleString()}
            subtext="Student Performance Factors"
          />
          <StatCard
            label="Usable Cleaned Records"
            value={(dataset_overview.cleaned_records || 6606).toLocaleString()}
            subtext={`${(((dataset_overview.cleaned_records || 6606) / (dataset_overview.total_records || 6607)) * 100).toFixed(1)}% retained (1 >100 outlier removed)`}
          />
          <StatCard
            label="Train / Test Split"
            value={`${(dataset_overview.training_samples || 5284).toLocaleString()} / ${(dataset_overview.testing_samples || 1322).toLocaleString()}`}
            subtext="80:20 leakage-free split (seed=42)"
          />
          <StatCard
            label="Model Feature Count"
            value={dataset_overview.selected_features_count || 8}
            subtext={`Target: ${dataset_overview.target_variable || 'Exam_Score'} (0–100)`}
          />
        </div>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Activity size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Empirical Score Distribution</h2>
        </div>
        <div className="card">
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={score_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" vertical={false} />
                <XAxis dataKey="bin_range" stroke="#5E5A75" fontSize={12} tickLine={false} />
                <YAxis stroke="#5E5A75" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E3F0',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" fill="#5B3FD6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '12px', textAlign: 'center' }}>
            Frequency distribution of student examination scores in the cleaned training dataset (mean = 67.24, std = 3.90).
          </p>
        </div>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <GitCompare size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Linear Regression Model Comparison (5F vs 8F Production{expKagMetrics ? ' vs Additional 4F' : ''})</h2>
        </div>
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-page-bg)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-main-text)' }}>Evaluation Metric</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-muted-text)' }}>5-Feature Baseline</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-primary)' }}>8-Feature Primary OLS</th>
                {expKagMetrics && (
                  <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-muted-text)' }}>Additional 4-Feature (Multi-Dataset)</th>
                )}
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>8F vs 5F Delta</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>R² Score (Variance Explained)</td>
                <td className="tabular-nums" style={{ padding: '12px 18px' }}>{baseR2.toFixed(4)}</td>
                <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {prodR2.toFixed(4)}
                </td>
                {expKagMetrics && (
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>
                    {expKagMetrics.r2_score.toFixed(4)}
                  </td>
                )}
                <td className="tabular-nums" style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  +{r2Delta}%
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>Mean Absolute Error (MAE)</td>
                <td className="tabular-nums" style={{ padding: '12px 18px' }}>{baseMae.toFixed(4)} pts</td>
                <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {prodMae.toFixed(4)} pts
                </td>
                {expKagMetrics && (
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>
                    {expKagMetrics.mae.toFixed(4)} pts
                  </td>
                )}
                <td className="tabular-nums" style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  {maeDelta} pts
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>Root Mean Squared Error (RMSE)</td>
                <td className="tabular-nums" style={{ padding: '12px 18px' }}>{baseRmse.toFixed(4)} pts</td>
                <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {prodRmse.toFixed(4)} pts
                </td>
                {expKagMetrics && (
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>
                    {expKagMetrics.rmse.toFixed(4)} pts
                  </td>
                )}
                <td className="tabular-nums" style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  {rmseDelta} pts
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>5-Fold Cross-Validation R²</td>
                <td className="tabular-nums" style={{ padding: '12px 18px' }}>{baseCvR2.toFixed(4)}</td>
                <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {prodCvR2.toFixed(4)}
                </td>
                {expKagMetrics && (
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>
                    {(expCvR2 ?? 0.3777).toFixed(4)}
                  </td>
                )}
                <td className="tabular-nums" style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  +{((prodCvR2 - baseCvR2) * 100).toFixed(2)}%
                </td>
              </tr>
              <tr>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>Included Feature Set</td>
                <td style={{ padding: '12px 18px', color: 'var(--color-muted-text)', fontSize: '12px' }}>
                  Hours, Attendance, Previous, Sleep, Extracurricular
                </td>
                <td style={{ padding: '12px 18px', color: 'var(--color-primary)', fontWeight: 600, fontSize: '12px' }}>
                  + Tutoring Sessions, Resource Access, Parental Involvement
                </td>
                {expKagMetrics && (
                  <td style={{ padding: '12px 18px', color: 'var(--color-muted-text)', fontSize: '12px' }}>
                    4 harmonized features (5,284 Kaggle + 320 SQ synthetic)
                  </td>
                )}
                <td style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  +3 Features
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {high_score_analysis && (
        <section style={{ marginBottom: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Compass size={20} color="var(--color-primary)" />
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>High-Score Coverage & Boundary Analysis</h2>
          </div>
          <div className="grid-3" style={{ marginBottom: '16px' }}>
            <div className="card">
              <div style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '4px' }}>Actual High Scorers (&gt;80)</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                {high_score_analysis.actual_gt_80_count ?? 42} students
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '4px' }}>
                {(high_score_analysis.actual_gt_80_pct ?? 0.64).toFixed(2)}% of training dataset
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '4px' }}>Observed Prediction Boundary</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-primary)' }}>
                {(high_score_analysis.max_prediction_observed ?? 79.27).toFixed(2)} marks
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '4px' }}>
                Highest prediction on test cohort
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '4px' }}>Theoretical Score Ceiling</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-status-ontrack-text)' }}>
                {(high_score_analysis.theoretical_ceiling ?? 84.73).toFixed(2)} marks
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '4px' }}>
                Achievable with optimal 8-factor profile
              </div>
            </div>
          </div>
          <div className="card" style={{ backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
            The 8-feature Multiple Linear Regression model expands the theoretical prediction boundary from 79.61 to 84.73 marks. Because actual high scores (&gt;80) account for only 0.64% of the dataset, Ordinary Least Squares naturally contracts predictions toward the empirical population mean of 67.24 due to regression-to-the-mean dynamics.
          </div>
        </section>
      )}

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <TrendingUp size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Empirical Factor Relationships (Score Predictor)</h2>
        </div>

        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
            Feature Correlation with Examination Score
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
            Pearson correlation coefficients (r) evaluated on cleaned training data
          </p>
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={examCorrelations} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" horizontal={false} />
                <XAxis type="number" domain={[-0.2, 0.8]} stroke="#5E5A75" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#5E5A75" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E3F0',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="correlation" fill="#5B3FD6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
              Study Hours vs Average Exam Score
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
              Empirical mean score across weekly hours studied
            </p>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bivariate_relationships.hours_vs_score || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" vertical={false} />
                  <XAxis dataKey="x" stroke="#5E5A75" fontSize={11} tickLine={false} />
                  <YAxis stroke="#5E5A75" fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E3F0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Line type="monotone" dataKey="y" stroke="#5B3FD6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
              Attendance vs Average Exam Score
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
              Empirical mean score across attendance percentage
            </p>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bivariate_relationships.attendance_vs_score || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" vertical={false} />
                  <XAxis dataKey="x" stroke="#5E5A75" fontSize={11} tickLine={false} />
                  <YAxis stroke="#5E5A75" fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E3F0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Line type="monotone" dataKey="y" stroke="#8C77E6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
              Previous Score vs Average Exam Score
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
              Empirical linear progression across prior exam scores
            </p>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bivariate_relationships.previous_vs_score || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" vertical={false} />
                  <XAxis dataKey="x" stroke="#5E5A75" fontSize={11} tickLine={false} />
                  <YAxis stroke="#5E5A75" fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E3F0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Line type="monotone" dataKey="y" stroke="#5B3FD6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
              Tutoring Sessions vs Average Exam Score
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
              Empirical mean score across monthly tutoring frequency
            </p>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bivariate_relationships.tutoring_vs_score || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3F0" vertical={false} />
                  <XAxis dataKey="x" stroke="#5E5A75" fontSize={11} tickLine={false} />
                  <YAxis stroke="#5E5A75" fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E3F0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Line type="monotone" dataKey="y" stroke="#8C77E6" strokeWidth={2} dot={true} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Layers size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Model Regression Coefficients (Model 1)</h2>
        </div>
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-page-bg)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-main-text)' }}>Feature / Indicator</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-main-text)' }}>Model Coefficient (Standardized)</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-main-text)' }}>Impact Direction</th>
              </tr>
            </thead>
            <tbody>
              {regression_coefficients.map((row) => (
                <tr key={row.feature} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>{row.display_name}</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {row.coefficient > 0 ? `+${row.coefficient.toFixed(4)}` : row.coefficient.toFixed(4)}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <span className={`badge ${row.impact_direction === 'Positive' ? 'badge-strong' : 'badge-atrisk'}`}>
                      {row.impact_direction}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '12px 18px', backgroundColor: 'var(--color-page-bg)', fontSize: '12px', color: 'var(--color-muted-text)' }}>
            Regression coefficients describe the fitted linear weights on standardized features. They quantify statistical associations within this training dataset and do not independently establish causal impact.
          </div>
        </div>
      </section>

      {academic_risk_analysis && (
        <section style={{
          marginBottom: '36px',
          paddingTop: '24px',
          borderTop: '2px dashed var(--color-border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
            <ShieldAlert size={20} color="var(--color-status-ontrack-text)" />
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
              Academic Risk Analysis &amp; Baseline Comparison (UCI Dataset)
            </h2>
            <span className="badge badge-ontrack" style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em' }}>
              EXPERIMENTAL FEATURE
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
            Experimental Feature — Secondary UCI Logistic Regression classifier kept independent from the primary Multiple Linear Regression score predictor above.
          </p>

          <div className="grid-4" style={{ marginBottom: '20px' }}>
            <StatCard
              label="UCI Cohort Size"
              value={riskDataset?.total_records || 395}
              subtext="Secondary mathematics students"
            />
            <StatCard
              label="Empirical Risk Prevalence"
              value={`${((riskDataset?.at_risk_prevalence ?? 0.3291) * 100).toFixed(1)}%`}
              subtext={`${riskDataset?.at_risk_records || 130} of 395 scored G3 < 10`}
            />
            <StatCard
              label="Risk Recall (Sensitivity)"
              value={`${((riskEval?.recall_at_risk ?? 0.7308) * 100).toFixed(1)}%`}
              subtext="19 of 26 test-set at-risk captured"
            />
            <StatCard
              label="Test Balanced Accuracy"
              value={`${((riskEval?.balanced_accuracy ?? 0.7239) * 100).toFixed(1)}%`}
              subtext="vs 50.00% dummy baseline"
            />
          </div>

          <div className="card" style={{ padding: '0', overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
                Classification Performance: Logistic Regression vs Baseline
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--color-muted-text)' }}>
                Evaluated on 79 held-out test students (26 At Risk, 53 Likely to Pass) with decision threshold t = 0.45
              </p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-page-bg)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 18px', fontWeight: 600 }}>Metric</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-muted-text)' }}>Dummy Baseline (Majority)</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-primary)' }}>Logistic Regression (Class-Weighted)</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>Absolute Delta</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>Balanced Accuracy</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>50.00%</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {((riskEval?.balanced_accuracy ?? 0.7239) * 100).toFixed(2)}%
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    +22.39%
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>F1-Score (At-Risk Class)</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>0.0000</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {(riskEval?.f1_score ?? 0.6333).toFixed(4)}
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    +0.6333
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>Recall (Sensitivity for At-Risk)</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>0.0% (0 / 26)</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {((riskEval?.recall_at_risk ?? 0.7308) * 100).toFixed(1)}% (19 / 26)
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    +73.08%
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>Precision (Positive Predictive Value)</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>0.0%</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {((riskEval?.precision_at_risk ?? 0.5588) * 100).toFixed(1)}% (19 / 34)
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    +55.88%
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>ROC-AUC / PR-AUC</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>0.5000 / 0.3291</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {(riskEval?.roc_auc ?? 0.7565).toFixed(4)} / {(riskEval?.pr_auc ?? 0.6141).toFixed(4)}
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    +0.2565 / +0.2850
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '12px 18px', fontWeight: 500 }}>Brier Probability Calibration Score</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px' }}>0.3291</td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {(riskEval?.brier_score ?? 0.2006).toFixed(4)}
                  </td>
                  <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>
                    -0.1285 (Lower error)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid-2" style={{ marginBottom: '20px' }}>
            <div className="card">
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>
                Logistic Regression Confusion Matrix
              </h4>
              <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
                Decision Threshold = 0.45 (Prioritizes student early intervention)
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>True Negative</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-ontrack-text)', margin: '4px 0' }}>
                    {riskEval?.confusion_matrix?.true_negatives ?? 38}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>Pass predicted as Pass</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>False Positive</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-needsattention-text)', margin: '4px 0' }}>
                    {riskEval?.confusion_matrix?.false_positives ?? 15}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>Pass flagged for support</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>False Negative</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-atrisk-text)', margin: '4px 0' }}>
                    {riskEval?.confusion_matrix?.false_negatives ?? 7}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>At-risk student missed</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>True Positive</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-primary)', margin: '4px 0' }}>
                    {riskEval?.confusion_matrix?.true_positives ?? 19}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>At-risk correctly identified</div>
                </div>
              </div>
            </div>

            <div className="card">
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>
                Dummy Classifier Confusion Matrix (Baseline)
              </h4>
              <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
                Always predicts majority class (Pass). Completely fails to detect at-risk students.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>True Negative</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-ontrack-text)', margin: '4px 0' }}>
                    {dummyEval?.confusion_matrix?.true_negatives ?? 53}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>Pass predicted as Pass</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>False Positive</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-muted-text)', margin: '4px 0' }}>
                    0
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>Zero false alarms</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>False Negative</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-atrisk-text)', margin: '4px 0' }}>
                    {dummyEval?.confusion_matrix?.false_negatives ?? 26}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>100% of at-risk missed</div>
                </div>
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--color-page-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-muted-text)', textTransform: 'uppercase' }}>True Positive</div>
                  <div className="tabular-nums" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-status-atrisk-text)', margin: '4px 0' }}>
                    0
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>Zero support detected</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
                Academic Risk Indicators & Odds Ratios (Model 2)
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--color-muted-text)' }}>
                Logistic regression coefficients and corresponding multiplicative odds ratios (OR = e^β)
              </p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-page-bg)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 18px', fontWeight: 600 }}>Indicator</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600 }}>Standardized Weight (β)</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600 }}>Odds Ratio (e^β)</th>
                  <th style={{ padding: '12px 18px', fontWeight: 600 }}>Statistical Association</th>
                </tr>
              </thead>
              <tbody>
                {riskImpacts.map((row) => (
                  <tr key={row.feature} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 18px', fontWeight: 500 }}>{row.display_name}</td>
                    <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 600, color: row.coefficient > 0 ? 'var(--color-status-atrisk-text)' : 'var(--color-status-ontrack-text)' }}>
                      {row.coefficient > 0 ? `+${row.coefficient.toFixed(4)}` : row.coefficient.toFixed(4)}
                    </td>
                    <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {(row.odds_ratio || 1.0).toFixed(2)}x
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <span className={`badge ${(row.impact_direction || '').includes('Reduces') ? 'badge-strong' : 'badge-atrisk'}`}>
                        {row.impact_direction}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <AlertTriangle size={20} color="var(--color-status-ontrack-text)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>System Architecture & Model Limitations</h2>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
              <strong style={{ color: 'var(--color-main-text)' }}>Primary Core vs. Experimental Companion:</strong> Model 1 (Multiple Linear Regression on 6,606 records) is the core score-prediction architecture, while Model 2 (Logistic Regression on 395 UCI Mathematics records) operates independently as an <strong>Experimental Feature</strong> with distinct feature definitions and target scales.
            </li>
            <li style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
              <strong style={{ color: 'var(--color-main-text)' }}>Early Warning vs Grading:</strong> The experimental risk screening module deliberately excludes internal interim evaluations (G1 and G2) so it serves strictly as an early-screening indicator prior to examination cycles.
            </li>
            {model_limitations.map((item, idx) => (
              <li key={idx} style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
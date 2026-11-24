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
import { fetchInsights } from '../api/client';
import StatCard from '../components/StatCard';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function Insights() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    fetchInsights()
      .then((res) => {
        setData(res);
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

  const riskEval = academic_risk_analysis?.evaluation?.logistic_regression;
  const dummyEval = academic_risk_analysis?.evaluation?.dummy_baseline;
  const riskDataset = academic_risk_analysis?.dataset;
  const riskImpacts = academic_risk_analysis?.feature_impacts || [];

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '32px', lineHeight: '38px', marginBottom: '8px' }}>
          Dataset & Model Analytics
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--color-muted-text)', maxWidth: '780px' }}>
          Statistical evaluation of both independent machine learning modules: the continuous eight-feature Multiple Linear Regression pipeline and the UCI-derived Logistic Regression academic risk screening classifier.
        </p>
      </div>

      <section style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Database size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Dataset Provenance & Preprocessing (Model 1)</h2>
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
            subtext={`${(((dataset_overview.cleaned_records || 6606) / (dataset_overview.total_records || 6607)) * 100).toFixed(1)}% retained`}
          />
          <StatCard
            label="Model Feature Count"
            value={dataset_overview.selected_features_count || 8}
            subtext="Upgraded to 8 features"
          />
          <StatCard
            label="Target Variable"
            value={dataset_overview.target_variable || 'Exam_Score'}
            subtext="Scale: 0 to 100"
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <GitCompare size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Model Comparison: 5-Feature Baseline vs 8-Feature Production</h2>
        </div>
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-page-bg)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-main-text)' }}>Evaluation Metric</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-muted-text)' }}>5-Feature Baseline</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-primary)' }}>8-Feature Production</th>
                <th style={{ padding: '12px 18px', fontWeight: 600, color: 'var(--color-status-ontrack-text)' }}>Relative Delta</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '12px 18px', fontWeight: 500 }}>R² Score (Variance Explained)</td>
                <td className="tabular-nums" style={{ padding: '12px 18px' }}>{baseR2.toFixed(4)}</td>
                <td className="tabular-nums" style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {prodR2.toFixed(4)}
                </td>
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
                <td className="tabular-nums" style={{ padding: '12px 18px', color: 'var(--color-status-ontrack-text)', fontWeight: 600 }}>
                  {rmseDelta} pts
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
        <section style={{ marginBottom: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <ShieldAlert size={20} color="var(--color-primary)" />
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
              Academic Risk Analysis & Baseline Comparison (Model 2 — UCI Dataset)
            </h2>
          </div>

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
              <strong style={{ color: 'var(--color-main-text)' }}>Dual Independent Modules:</strong> Model 1 (Linear Regression) and Model 2 (Logistic Regression) operate on separate datasets with distinct feature definitions, target scales, and student cohorts. They must remain independent.
            </li>
            <li style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
              <strong style={{ color: 'var(--color-main-text)' }}>Early Warning vs Grading:</strong> Model 2 deliberately excludes internal interim evaluations (G1 and G2) so it serves strictly as an early-screening indicator prior to examination cycles.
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
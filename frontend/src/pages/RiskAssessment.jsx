import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Shuffle,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  BookOpen,
  Calendar,
  Users,
  Compass,
  ArrowRight
} from 'lucide-react';
import {
  fetchRiskMetadata,
  predictAcademicRisk,
  fetchRiskRandomProfile
} from '../api/client';
import SliderInput from '../components/SliderInput';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function RiskAssessment() {
  const [formData, setFormData] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [riskResult, setRiskResult] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [apiError, setApiError] = useState(null);

  const debounceTimerRef = useRef(null);
  const latestInputsRef = useRef(null);

  const executeRiskPrediction = async (currentInputs) => {
    latestInputsRef.current = currentInputs;
    setPredicting(true);
    try {
      const res = await predictAcademicRisk(currentInputs);
      if (latestInputsRef.current === currentInputs) {
        setRiskResult(res);
        setApiError(null);
      }
    } catch (err) {
      setApiError(err.message || 'Academic risk evaluation failed');
    } finally {
      setPredicting(false);
    }
  };

  const initializeData = () => {
    setInitialLoading(true);
    setApiError(null);

    fetchRiskMetadata()
      .then((meta) => {
        setMetadata(meta);
        const defaults = {
          age: Number(meta.input_defaults.age),
          studytime: Number(meta.input_defaults.studytime),
          failures: Number(meta.input_defaults.failures),
          absences: Number(meta.input_defaults.absences),
          schoolsup: String(meta.input_defaults.schoolsup),
          famsup: String(meta.input_defaults.famsup),
          paid: String(meta.input_defaults.paid),
          activities: String(meta.input_defaults.activities),
          higher: String(meta.input_defaults.higher),
          internet: String(meta.input_defaults.internet)
        };
        setFormData(defaults);
        return predictAcademicRisk(defaults);
      })
      .then((pred) => {
        if (pred) setRiskResult(pred);
        setInitialLoading(false);
      })
      .catch((err) => {
        setApiError(err.message || 'Failed to initialize academic risk module.');
        setInitialLoading(false);
      });
  };

  useEffect(() => {
    initializeData();
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleFieldChange = (field, value) => {
    if (!formData) return;
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => executeRiskPrediction(updated), 250);
  };

  const handleResetDefaults = () => {
    if (!metadata || !metadata.input_defaults) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    const defaults = {
      age: Number(metadata.input_defaults.age),
      studytime: Number(metadata.input_defaults.studytime),
      failures: Number(metadata.input_defaults.failures),
      absences: Number(metadata.input_defaults.absences),
      schoolsup: String(metadata.input_defaults.schoolsup),
      famsup: String(metadata.input_defaults.famsup),
      paid: String(metadata.input_defaults.paid),
      activities: String(metadata.input_defaults.activities),
      higher: String(metadata.input_defaults.higher),
      internet: String(metadata.input_defaults.internet)
    };
    setFormData(defaults);
    executeRiskPrediction(defaults);
  };

  const handleGenerateRandom = async () => {
    if (generating || predicting) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setGenerating(true);
    setApiError(null);
    try {
      const profile = await fetchRiskRandomProfile();
      const newInputs = {
        age: Number(profile.age),
        studytime: Number(profile.studytime),
        failures: Number(profile.failures),
        absences: Number(profile.absences),
        schoolsup: String(profile.schoolsup),
        famsup: String(profile.famsup),
        paid: String(profile.paid),
        activities: String(profile.activities),
        higher: String(profile.higher),
        internet: String(profile.internet)
      };
      setFormData(newInputs);
      await executeRiskPrediction(newInputs);
    } catch (err) {
      setApiError(err.message || 'Failed to sample random risk profile.');
    } finally {
      setGenerating(false);
    }
  };

  if (initialLoading || !metadata || !formData) {
    return (
      <div style={{ padding: '60px 0' }}>
        <LoadingState message="Loading UCI Student Performance risk model and baseline screening..." />
      </div>
    );
  }

  if (apiError && !riskResult) {
    return (
      <ErrorState
        title="Risk Assessment Server Error"
        message={apiError}
        onRetry={initializeData}
      />
    );
  }

  const isBusy = generating || predicting;
  const isAtRisk = riskResult?.is_at_risk;
  const riskProb = riskResult ? riskResult.risk_probability : 0.0;
  const threshold = metadata?.decision_threshold || 0.45;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
          <h1 style={{ fontSize: '28px', lineHeight: '34px' }}>
            Academic Risk Assessment
          </h1>
          <span
            className="badge badge-ontrack"
            style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em' }}
          >
            EXPERIMENTAL FEATURE
          </span>
        </div>
        <p style={{ fontSize: '14px', color: 'var(--color-muted-text)', maxWidth: '820px' }}>
          Secondary experimental screening module built alongside the primary Multiple Linear Regression score predictor, trained independently on the UCI Student Performance (Mathematics) dataset to flag potential academic risk (final grade G3 &lt; 10 / 20) and suggest support actions.
        </p>
        <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="badge badge-ontrack" style={{ fontSize: '11px', fontWeight: 600 }}>
            Tag: Experimental Feature
          </span>
          <span className="badge badge-neutral" style={{ fontSize: '11px' }}>
            Model: Logistic Regression (Class-Weighted)
          </span>
          <span className="badge badge-neutral" style={{ fontSize: '11px' }}>
            Dataset: UCI Mathematics (395 records)
          </span>
          <span className="badge badge-neutral" style={{ fontSize: '11px' }}>
            Threshold: {threshold}
          </span>
        </div>
        <div style={{ marginTop: '10px', padding: '8px 12px', backgroundColor: 'var(--color-primary-tint)', borderRadius: '6px', fontSize: '12px', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span>Core project model: Multiple Linear Regression (Exam Score 0–100).</span>
          <Link to="/predict" style={{ fontWeight: 600, textDecoration: 'underline', color: 'var(--color-primary)' }}>
            Open Primary Score Predictor &rarr;
          </Link>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                  Student Behavioral Profile
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
                  UCI pre-final indicators (excluding examination grades G1, G2, G3)
                </p>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={isBusy}
                  className="btn btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px', opacity: isBusy ? 0.6 : 1 }}
                  title="Reset inputs to UCI dataset medians"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleGenerateRandom}
                  disabled={isBusy}
                  className="btn"
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-primary-tint)',
                    color: 'var(--color-primary)',
                    border: '1px solid var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    opacity: isBusy ? 0.6 : 1,
                    cursor: isBusy ? 'not-allowed' : 'pointer'
                  }}
                  title="Sample a genuine student record from the UCI Mathematics dataset"
                >
                  {generating ? (
                    <span style={{
                      width: '10px',
                      height: '10px',
                      border: '2px solid var(--color-primary)',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.7s linear infinite'
                    }} />
                  ) : (
                    <Shuffle size={11} />
                  )}
                  Generate Random Profile
                </button>
              </div>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-muted-text)', marginTop: '8px', fontStyle: 'italic' }}>
              Sample a student from the 395 UCI Mathematics cohort to test passing or at-risk cases.
            </p>
          </div>

          <SliderInput
            id="input-age"
            label="Student Age"
            value={formData.age}
            min={15}
            max={22}
            step={1}
            unit="years"
            subtext="Age between 15 and 22 years"
            onChange={(val) => handleFieldChange('age', val)}
          />

          <div style={{ marginTop: '12px' }}>
            <div className="field-label">
              <span>Weekly Study Time</span>
              <span className="badge badge-neutral">
                {formData.studytime === 1 ? '< 2 hrs' : formData.studytime === 2 ? '2–5 hrs' : formData.studytime === 3 ? '5–10 hrs' : '> 10 hrs'}
              </span>
            </div>
            <div className="segmented-control" role="group" aria-label="Weekly Study Time">
              {[
                { val: 1, label: '< 2 hrs' },
                { val: 2, label: '2–5 hrs' },
                { val: 3, label: '5–10 hrs' },
                { val: 4, label: '> 10 hrs' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={formData.studytime === opt.val ? 'active' : ''}
                  onClick={() => handleFieldChange('studytime', opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="field-subtext">
              Hours spent in independent study outside classroom hours
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div className="field-label">
              <span>Past Class Failures</span>
              <span className={`badge ${formData.failures > 0 ? 'badge-atrisk' : 'badge-strong'}`}>
                {formData.failures === 0 ? 'None' : formData.failures === 1 ? '1 Failure' : formData.failures === 2 ? '2 Failures' : '3+ Failures'}
              </span>
            </div>
            <div className="segmented-control" role="group" aria-label="Past Class Failures">
              {[
                { val: 0, label: 'None (0)' },
                { val: 1, label: 'One (1)' },
                { val: 2, label: 'Two (2)' },
                { val: 3, label: '3+ (3)' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={formData.failures === opt.val ? 'active' : ''}
                  onClick={() => handleFieldChange('failures', opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="field-subtext">
              Number of previous academic course failures
            </div>
          </div>

          <SliderInput
            id="input-absences"
            label="School Absences"
            value={formData.absences}
            min={0}
            max={75}
            step={1}
            unit="days"
            subtext="Cumulative class absence count (distinct from percentage)"
            onChange={(val) => handleFieldChange('absences', val)}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '12px' }}>
            <div>
              <div className="field-label">
                <span>School Extra Support</span>
              </div>
              <div className="segmented-control" role="group" aria-label="School Support">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.schoolsup === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('schoolsup', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="field-label">
                <span>Family Support</span>
              </div>
              <div className="segmented-control" role="group" aria-label="Family Support">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.famsup === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('famsup', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="field-label">
                <span>Extra Paid Classes</span>
              </div>
              <div className="segmented-control" role="group" aria-label="Paid Classes">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.paid === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('paid', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="field-label">
                <span>Extracurriculars</span>
              </div>
              <div className="segmented-control" role="group" aria-label="Activities">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.activities === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('activities', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="field-label">
                <span>Wants Higher Ed</span>
              </div>
              <div className="segmented-control" role="group" aria-label="Higher Education">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.higher === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('higher', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="field-label">
                <span>Internet Access</span>
              </div>
              <div className="segmented-control" role="group" aria-label="Internet Access">
                {['no', 'yes'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={formData.internet === opt ? 'active' : ''}
                    onClick={() => handleFieldChange('internet', opt)}
                  >
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button
              type="button"
              onClick={() => executeRiskPrediction(formData)}
              disabled={isBusy}
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {predicting ? 'Evaluating Risk Profile...' : 'Evaluate Academic Risk'}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ position: 'relative' }}>
            {predicting && (
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                color: 'var(--color-primary)'
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary)',
                  animation: 'pulse 1s infinite'
                }} />
                Updating...
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isAtRisk ? (
                  <AlertTriangle size={22} color="var(--color-status-atrisk-text)" />
                ) : (
                  <CheckCircle size={22} color="var(--color-status-strong-text)" />
                )}
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                    {riskResult?.result_headline}
                  </h2>
                  <span className={`badge ${isAtRisk ? 'badge-atrisk' : 'badge-strong'}`} style={{ marginTop: '4px' }}>
                    {riskResult?.predicted_class} ({riskResult?.risk_level})
                  </span>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: 'var(--color-page-bg)',
              borderRadius: 'var(--radius-control)',
              border: '1px solid var(--color-border)',
              padding: '16px',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-main-text)' }}>
                  Model Failure Risk Score
                </span>
                <span className="tabular-nums" style={{ fontSize: '20px', fontWeight: 700, color: isAtRisk ? 'var(--color-status-atrisk-text)' : 'var(--color-status-strong-text)' }}>
                  {riskResult?.risk_score_percentage}%
                </span>
              </div>

              <div style={{ position: 'relative', width: '100%', height: '10px', backgroundColor: '#E6E3F0', borderRadius: '5px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, Math.max(0, riskProb * 100))}%`,
                    backgroundColor: isAtRisk ? '#B42B3A' : '#1F7A4D',
                    borderRadius: '5px',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-muted-text)', marginTop: '6px' }}>
                <span>0% Risk</span>
                <span>Decision Threshold: {(threshold * 100).toFixed(0)}%</span>
                <span>100% Risk</span>
              </div>
            </div>

            <p style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)', marginBottom: '14px' }}>
              {riskResult?.result_explanation}
            </p>

            <div style={{
              backgroundColor: 'var(--color-page-bg)',
              borderLeft: '3px solid var(--color-primary)',
              padding: '10px 14px',
              borderRadius: '0 6px 6px 0',
              fontSize: '12px',
              lineHeight: '18px',
              color: 'var(--color-muted-text)'
            }}>
              {riskResult?.disclaimer}
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Compass size={18} color="var(--color-primary)" />
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                Recommended Support Actions
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '14px' }}>
              Targeted educational interventions based on this student’s risk profile:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {riskResult?.recommended_actions?.map((act, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'var(--color-page-bg)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-control)',
                    padding: '12px 14px'
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-main-text)', marginBottom: '3px' }}>
                    {act.title}
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--color-muted-text)' }}>
                    {act.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '16px 20px', fontSize: '12px', lineHeight: '18px', color: 'var(--color-muted-text)' }}>
            <strong style={{ color: 'var(--color-main-text)', display: 'block', marginBottom: '4px' }}>
              UCI Dataset Reference & Population Context
            </strong>
            Cortez, P. (2008). <em>Student Performance</em>. UCI Machine Learning Repository. DOI: 10.24432/C5TG7T. Data collected from secondary school mathematics students in the Alentejo region of Portugal. Model outcomes reflect historical patterns in this specific cohort and are intended to assist educators, not replace academic discretion.
          </div>
        </div>
      </div>
    </div>
  );
}

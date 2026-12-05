import React, { useState, useEffect, useRef } from 'react';
import { Layers, Info, Shuffle, AlertTriangle } from 'lucide-react';
import {
  fetchExperimentalMetadata,
  predictExperimentalScore,
  fetchExperimentalRandomProfile
} from '../api/client';
import SliderInput from './SliderInput';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const ADDITIONAL_MODEL_NOTE =
  'This 4-feature model uses harmonized Kaggle and Statistics Quest synthetic datasets. Its results are statistical estimates derived from synthetic data, are not independently validated on real institutional student records, and do not guarantee examination outcomes.';

export default function ExperimentalPredictorPanel() {
  const [metadata, setMetadata] = useState(null);
  const [formData, setFormData] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [apiError, setApiError] = useState(null);

  const debounceRef = useRef(null);
  const latestRef = useRef(null);

  const validateInputs = (inputs) => {
    const errs = {};
    const prev = Number(inputs.Previous_Scores);
    const att = Number(inputs.Attendance);
    const hrs = Number(inputs.Hours_Studied);
    if (Number.isNaN(prev) || prev < 0 || prev > 100) {
      errs.Previous_Scores = 'Previous score must be between 0 and 100.';
    }
    if (Number.isNaN(att) || att < 0 || att > 100) {
      errs.Attendance = 'Attendance must be between 0 and 100%.';
    }
    if (Number.isNaN(hrs) || hrs < 0 || hrs > 50) {
      errs.Hours_Studied = 'Weekly study hours must be between 0 and 50.';
    }
    return errs;
  };

  const runPrediction = async (inputs) => {
    const errs = validateInputs(inputs);
    setValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    const payload = {
      Previous_Scores: Number(inputs.Previous_Scores),
      Attendance: Number(inputs.Attendance),
      Hours_Studied: Number(inputs.Hours_Studied),
      has_tutoring: Number(inputs.has_tutoring)
    };
    latestRef.current = inputs;
    setPredicting(true);
    try {
      const res = await predictExperimentalScore(payload);
      if (latestRef.current === inputs) {
        setResult(res);
        setApiError(null);
      }
    } catch (err) {
      setApiError(err.message || 'Score prediction failed.');
    } finally {
      setPredicting(false);
    }
  };

  const initializeAdditionalModel = () => {
    setLoading(true);
    setApiError(null);
    fetchExperimentalMetadata()
      .then((meta) => {
        setMetadata(meta);
        const defaults = {
          Previous_Scores: Number(meta.input_defaults.Previous_Scores),
          Attendance: Number(meta.input_defaults.Attendance),
          Hours_Studied: Number(meta.input_defaults.Hours_Studied),
          has_tutoring: Number(meta.input_defaults.has_tutoring)
        };
        setFormData(defaults);
        return predictExperimentalScore(defaults);
      })
      .then((pred) => {
        if (pred) setResult(pred);
        setLoading(false);
      })
      .catch((err) => {
        setApiError(err.message || 'Failed to initialize 4-feature predictor.');
        setLoading(false);
      });
  };

  useEffect(() => {
    initializeAdditionalModel();
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleFieldChange = (field, value) => {
    if (!formData) return;
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    const errs = validateInputs(updated);
    setValidationErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runPrediction(updated), 250);
  };

  const handleReset = () => {
    if (!metadata || !metadata.input_defaults) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const defaults = {
      Previous_Scores: Number(metadata.input_defaults.Previous_Scores),
      Attendance: Number(metadata.input_defaults.Attendance),
      Hours_Studied: Number(metadata.input_defaults.Hours_Studied),
      has_tutoring: Number(metadata.input_defaults.has_tutoring)
    };
    setFormData(defaults);
    setValidationErrors({});
    runPrediction(defaults);
  };

  const handleGenerateRandom = async () => {
    if (generating || predicting) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setGenerating(true);
    setApiError(null);
    try {
      const profile = await fetchExperimentalRandomProfile();
      const sampled = {
        Previous_Scores: Number(profile.Previous_Scores),
        Attendance: Number(profile.Attendance),
        Hours_Studied: Number(profile.Hours_Studied),
        has_tutoring: Number(profile.has_tutoring)
      };
      setFormData(sampled);
      setValidationErrors({});
      await runPrediction(sampled);
    } catch (err) {
      setApiError(err.message || 'Failed to generate random profile.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading || !metadata || !formData) {
    return (
      <div style={{ padding: '48px 0' }}>
        <LoadingState message="Loading additional 4-feature synthetic-augmented model..." />
      </div>
    );
  }

  if (apiError && !result) {
    return (
      <ErrorState
        title="4-Feature Model Error"
        message={apiError}
        onRetry={initializeAdditionalModel}
      />
    );
  }

  const isBusy = generating || predicting;
  const rmseMargin = Number(metadata?.evaluation_metrics?.kaggle_holdout?.rmse || 2.29);
  const rawScore = result ? result.raw_predicted_score : null;
  const roundedScore = result ? Math.max(0, Math.min(100, Math.round(result.predicted_score))) : null;
  const isBelowFloor = rawScore !== null && rawScore < 45;
  const isAboveSeventy = rawScore !== null && rawScore > 70;
  const lowEstimate = result ? Math.max(0, Math.round(result.predicted_score - rmseMargin)) : null;
  const highEstimate = result ? Math.min(100, Math.round(result.predicted_score + rmseMargin)) : null;

  return (
    <div style={{
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-card)',
      padding: '20px',
      backgroundColor: 'var(--color-surface)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '20px',
        paddingBottom: '14px',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            backgroundColor: 'var(--color-primary-tint)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Layers size={18} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                Additional 4-Feature Harmonized Model
              </h2>
              <span className="badge badge-neutral" style={{ fontWeight: 700, letterSpacing: '0.04em' }}>
                MULTI-DATASET
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
              Trained on 5,284 Kaggle + 320 Statistics Quest synthetic records across 4 compatible features
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                  Harmonized 4-Feature Inputs
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
                  Uses only features shared across both student score datasets.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isBusy}
                  className="btn btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px', opacity: isBusy ? 0.6 : 1 }}
                  title="Reset inputs to training set medians"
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
                  title="Sample a random student profile from the harmonized dataset"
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
                  Generate Random
                </button>
              </div>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-muted-text)', marginTop: '8px', fontStyle: 'italic' }}>
              Generate a sample student profile from the harmonized dataset.
            </p>
          </div>

          <SliderInput
            id="exp-previous-scores"
            label="Previous Examination Scores"
            value={Math.min(100, Math.max(0, Number(formData.Previous_Scores) || 0))}
            min={0}
            max={100}
            step={1}
            unit="pts"
            subtext="Prior exam marks on 0-100 scale"
            onChange={(val) => handleFieldChange('Previous_Scores', val)}
          />
          {validationErrors.Previous_Scores && (
            <div style={{ color: 'var(--color-status-atrisk-text)', fontSize: '12px', marginTop: '-12px', marginBottom: '12px' }}>
              {validationErrors.Previous_Scores}
            </div>
          )}

          <SliderInput
            id="exp-attendance"
            label="Attendance Percentage"
            value={Math.min(100, Math.max(0, Number(formData.Attendance) || 0))}
            min={0}
            max={100}
            step={0.1}
            unit="%"
            subtext="Class attendance percentage (0-100%)"
            onChange={(val) => handleFieldChange('Attendance', val)}
          />
          {validationErrors.Attendance && (
            <div style={{ color: 'var(--color-status-atrisk-text)', fontSize: '12px', marginTop: '-12px', marginBottom: '12px' }}>
              {validationErrors.Attendance}
            </div>
          )}

          <SliderInput
            id="exp-hours-studied"
            label="Weekly Study Hours"
            value={Math.min(50, Math.max(0, Number(formData.Hours_Studied) || 0))}
            min={0}
            max={50}
            step={0.1}
            unit="hrs/week"
            subtext="Weekly independent study duration (hours/week)"
            onChange={(val) => handleFieldChange('Hours_Studied', val)}
          />
          {validationErrors.Hours_Studied && (
            <div style={{ color: 'var(--color-status-atrisk-text)', fontSize: '12px', marginTop: '-12px', marginBottom: '12px' }}>
              {validationErrors.Hours_Studied}
            </div>
          )}

          <div style={{ marginTop: '8px', marginBottom: '16px' }}>
            <div className="field-label">
              <span>Tutoring</span>
              <span className="badge badge-neutral">
                {Number(formData.has_tutoring) === 1 ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="segmented-control" role="group" aria-label="Harmonized Tutoring">
              <button
                type="button"
                className={Number(formData.has_tutoring) === 0 ? 'active' : ''}
                onClick={() => handleFieldChange('has_tutoring', 0)}
              >
                No
              </button>
              <button
                type="button"
                className={Number(formData.has_tutoring) === 1 ? 'active' : ''}
                onClick={() => handleFieldChange('has_tutoring', 1)}
              >
                Yes
              </button>
            </div>
            <div className="field-subtext">
              Harmonized binary indicator (excludes tutoring frequency)
            </div>
          </div>

          <button
            type="button"
            onClick={() => runPrediction(formData)}
            disabled={isBusy}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {predicting ? 'Evaluating Score...' : 'Predict 4-Feature Score'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-muted-text)' }}>
                {result?.model || 'Synthetic-Augmented 4-Feature Linear Regression'}
              </span>
              <span className="badge badge-neutral">
                v{result?.model_version || '1.0'}
              </span>
            </div>

            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginBottom: '4px' }}>
                Predicted Examination Score
              </div>
              <div
                className="tabular-nums"
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '52px',
                  lineHeight: 1.05,
                  fontWeight: 700,
                  color: isBelowFloor
                    ? 'var(--color-status-atrisk-text)'
                    : isAboveSeventy
                      ? 'var(--color-status-strong-text)'
                      : 'var(--color-primary)'
                }}
              >
                {result ? result.predicted_score.toFixed(2) : '--'}
                <span style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-muted-text)' }}> / 100</span>
              </div>
              <div style={{ marginTop: '10px', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                {!result ? (
                  <span className="badge badge-neutral">Calculating estimate...</span>
                ) : isBelowFloor ? (
                  <span className="badge badge-atrisk" style={{ fontSize: '12px', fontWeight: 700, padding: '5px 12px', gap: '6px' }}>
                    <AlertTriangle size={14} />
                    <span>{`Likely ${roundedScore} / 100 or below`}</span>
                  </span>
                ) : isAboveSeventy ? (
                  <span className="badge badge-strong" style={{ fontSize: '12px', fontWeight: 600, padding: '5px 12px' }}>
                    {`Likely ${roundedScore} / 100 or above`}
                  </span>
                ) : (
                  <span className="badge badge-neutral" style={{
                    backgroundColor: 'var(--color-primary-tint)',
                    color: 'var(--color-primary)',
                    fontSize: '12px',
                    fontWeight: 600,
                    padding: '5px 12px'
                  }}>
                    {`Likely around ${lowEstimate} – ${highEstimate} / 100`}
                  </span>
                )}
              </div>
              <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--color-muted-text)' }}>
                Raw Model Output: {result ? result.raw_predicted_score.toFixed(2) : '--'}
                {result?.was_clipped ? ' (clipped to 0-100 display bounds)' : ''}
              </div>
            </div>

            <div style={{
              marginTop: '12px',
              padding: '12px',
              backgroundColor: 'var(--color-page-bg)',
              borderRadius: 'var(--radius-control)',
              border: '1px solid var(--color-border)'
            }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-muted-text)', marginBottom: '8px', letterSpacing: '0.04em' }}>
                FOUR FEATURES USED
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(result?.features_used || metadata.features || []).map((feat) => (
                  <span key={feat} className="badge badge-neutral" style={{ fontSize: '11px' }}>
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            role="note"
            style={{
              backgroundColor: 'var(--color-page-bg)',
              border: '1px solid var(--color-border)',
              borderLeft: '3px solid var(--color-primary)',
              borderRadius: 'var(--radius-card)',
              padding: '16px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}
          >
            <Info size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-main-text)', marginBottom: '4px' }}>
                Dataset & Validation Note
              </div>
              <p style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--color-muted-text)' }}>
                {ADDITIONAL_MODEL_NOTE}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

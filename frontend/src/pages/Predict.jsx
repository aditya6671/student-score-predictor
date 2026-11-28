import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shuffle, Layers, ShieldCheck } from 'lucide-react';
import { fetchMetadata, predictScore, fetchRandomProfile } from '../api/client';
import SliderInput from '../components/SliderInput';
import ScoreGauge from '../components/ScoreGauge';
import FactorChart from '../components/FactorChart';
import WhatIfInsights from '../components/WhatIfInsights';
import ExperimentalPredictorPanel from '../components/ExperimentalPredictorPanel';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function Predict() {
  const [predictorMode, setPredictorMode] = useState('production');
  const [formData, setFormData] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [apiError, setApiError] = useState(null);

  const debounceTimerRef = useRef(null);
  const latestInputsRef = useRef(null);

  const executePrediction = async (currentInputs) => {
    latestInputsRef.current = currentInputs;
    setPredicting(true);
    try {
      const res = await predictScore(currentInputs);
      if (latestInputsRef.current === currentInputs) {
        setPredictionResult(res);
        setApiError(null);
      }
    } catch (err) {
      setApiError(err.message || 'Prediction failed');
    } finally {
      setPredicting(false);
    }
  };

  const initializeData = () => {
    setInitialLoading(true);
    setApiError(null);

    fetchMetadata()
      .then((meta) => {
        setMetadata(meta);
        const defaults = {
          Hours_Studied: Number(meta.input_defaults.Hours_Studied),
          Attendance: Number(meta.input_defaults.Attendance),
          Previous_Scores: Number(meta.input_defaults.Previous_Scores),
          Sleep_Hours: Number(meta.input_defaults.Sleep_Hours),
          Extracurricular_Activities: String(meta.input_defaults.Extracurricular_Activities),
          Tutoring_Sessions: Number(meta.input_defaults.Tutoring_Sessions),
          Access_to_Resources: String(meta.input_defaults.Access_to_Resources),
          Parental_Involvement: String(meta.input_defaults.Parental_Involvement)
        };
        setFormData(defaults);
        return predictScore(defaults);
      })
      .then((pred) => {
        if (pred) setPredictionResult(pred);
        setInitialLoading(false);
      })
      .catch((err) => {
        setApiError(err.message || 'Failed to initialize predictor.');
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
    debounceTimerRef.current = setTimeout(() => executePrediction(updated), 250);
  };

  const handleResetDefaults = () => {
    if (!metadata || !metadata.input_defaults) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    const defaults = {
      Hours_Studied: Number(metadata.input_defaults.Hours_Studied),
      Attendance: Number(metadata.input_defaults.Attendance),
      Previous_Scores: Number(metadata.input_defaults.Previous_Scores),
      Sleep_Hours: Number(metadata.input_defaults.Sleep_Hours),
      Extracurricular_Activities: String(metadata.input_defaults.Extracurricular_Activities),
      Tutoring_Sessions: Number(metadata.input_defaults.Tutoring_Sessions),
      Access_to_Resources: String(metadata.input_defaults.Access_to_Resources),
      Parental_Involvement: String(metadata.input_defaults.Parental_Involvement)
    };
    setFormData(defaults);
    executePrediction(defaults);
  };

  const handleGenerateRandom = async () => {
    if (generating || predicting) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setGenerating(true);
    setApiError(null);
    try {
      const profile = await fetchRandomProfile();
      const newInputs = {
        Hours_Studied: Number(profile.Hours_Studied),
        Attendance: Number(profile.Attendance),
        Previous_Scores: Number(profile.Previous_Scores),
        Sleep_Hours: Number(profile.Sleep_Hours),
        Extracurricular_Activities: String(profile.Extracurricular_Activities),
        Tutoring_Sessions: Number(profile.Tutoring_Sessions),
        Access_to_Resources: String(profile.Access_to_Resources),
        Parental_Involvement: String(profile.Parental_Involvement)
      };
      setFormData(newInputs);
      await executePrediction(newInputs);
    } catch (err) {
      setApiError(err.message || 'Failed to generate random profile.');
    } finally {
      setGenerating(false);
    }
  };

  if (initialLoading || !metadata || !formData) {
    return (
      <div style={{ padding: '60px 0' }}>
        <LoadingState message="Loading dataset parameters and baseline prediction..." />
      </div>
    );
  }

  if (apiError && !predictionResult) {
    return (
      <ErrorState
        title="Prediction Server Error"
        message={apiError}
        onRetry={initializeData}
      />
    );
  }

  const studyRanges = metadata.feature_ranges.Hours_Studied;
  const attendanceRanges = metadata.feature_ranges.Attendance;
  const previousRanges = metadata.feature_ranges.Previous_Scores;
  const sleepRanges = metadata.feature_ranges.Sleep_Hours;
  const tutoringRanges = metadata.feature_ranges.Tutoring_Sessions;

  const isBusy = generating || predicting;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', lineHeight: '34px', marginBottom: '6px' }}>
          Prediction Dashboard
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-muted-text)' }}>
          Enter student academic indicators to evaluate predicted examination performance using the primary eight-factor Multiple Linear Regression model.
        </p>
        <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: 'var(--color-primary-tint)', borderRadius: '6px', fontSize: '12px', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span>Score prediction (Multiple Linear Regression) and academic risk screening use independent datasets.</span>
          <Link to="/risk-assessment" style={{ fontWeight: 600, textDecoration: 'underline', color: 'var(--color-primary)' }}>
            Explore Academic Risk Assessment (Experimental Feature) &rarr;
          </Link>
        </div>
      </div>

      <div style={{
        marginBottom: '20px',
        padding: '12px 16px',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-card)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-main-text)' }}>
          Prediction Pipeline Selection
        </span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} role="group" aria-label="Prediction Model Selection">
          <button
            type="button"
            onClick={() => setPredictorMode('production')}
            className={`btn ${predictorMode === 'production' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '7px 14px', fontSize: '12px' }}
          >
            <ShieldCheck size={14} />
            <span>Standard 8-Feature Model</span>
          </button>
          <button
            type="button"
            onClick={() => setPredictorMode('experimental')}
            className={`btn ${predictorMode === 'experimental' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '7px 14px', fontSize: '12px' }}
          >
            <Layers size={14} />
            <span>Additional 4-Feature Model</span>
            <span
              className="badge badge-neutral"
              style={{ fontSize: '10px', padding: '1px 6px', fontWeight: 700 }}
            >
              4-FEATURE
            </span>
          </button>
        </div>
      </div>

      {predictorMode === 'experimental' ? (
        <ExperimentalPredictorPanel />
      ) : (
        <div className="grid-3">
        <div className="card">
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                  Student Details
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
                  Adjust values to explore score variations.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button
                  onClick={handleResetDefaults}
                  disabled={isBusy}
                  className="btn btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px', opacity: isBusy ? 0.6 : 1 }}
                  title="Reset inputs to training set medians"
                >
                  Reset
                </button>
                <button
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
                  title="Sample a random student profile from the dataset"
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
              Generate a sample student profile from the dataset.
            </p>
          </div>

          <SliderInput
            id="input-hours"
            label="Study Hours per Week"
            value={formData.Hours_Studied}
            min={studyRanges.min}
            max={studyRanges.max}
            step={1}
            unit="hrs/week"
            subtext="Total weekly independent study time"
            onChange={(val) => handleFieldChange('Hours_Studied', val)}
          />

          <SliderInput
            id="input-attendance"
            label="Attendance"
            value={formData.Attendance}
            min={attendanceRanges.min}
            max={attendanceRanges.max}
            step={1}
            unit="%"
            subtext="Classroom attendance percentage"
            onChange={(val) => handleFieldChange('Attendance', val)}
          />

          <SliderInput
            id="input-previous"
            label="Previous Score"
            value={formData.Previous_Scores}
            min={previousRanges.min}
            max={previousRanges.max}
            step={1}
            unit="pts"
            subtext="Score obtained in previous examination"
            onChange={(val) => handleFieldChange('Previous_Scores', val)}
          />

          <SliderInput
            id="input-sleep"
            label="Sleep per Night"
            value={formData.Sleep_Hours}
            min={sleepRanges.min}
            max={sleepRanges.max}
            step={1}
            unit="hrs/night"
            subtext="Average sleep duration per night"
            onChange={(val) => handleFieldChange('Sleep_Hours', val)}
          />

          <SliderInput
            id="input-tutoring"
            label="Tutoring Sessions"
            value={formData.Tutoring_Sessions}
            min={tutoringRanges ? tutoringRanges.min : 0}
            max={tutoringRanges ? tutoringRanges.max : 8}
            step={1}
            unit="sessions"
            subtext="Monthly academic tutoring sessions attended"
            onChange={(val) => handleFieldChange('Tutoring_Sessions', val)}
          />

          <div style={{ marginTop: '4px' }}>
            <div className="field-label">
              <span>Extracurricular Activities</span>
              <span className="badge badge-neutral">{formData.Extracurricular_Activities}</span>
            </div>
            <div className="segmented-control" role="group" aria-label="Extracurricular Activities">
              <button
                type="button"
                className={formData.Extracurricular_Activities === 'No' ? 'active' : ''}
                onClick={() => handleFieldChange('Extracurricular_Activities', 'No')}
              >
                No
              </button>
              <button
                type="button"
                className={formData.Extracurricular_Activities === 'Yes' ? 'active' : ''}
                onClick={() => handleFieldChange('Extracurricular_Activities', 'Yes')}
              >
                Yes
              </button>
            </div>
            <div className="field-subtext">
              Active participation in sports, clubs, or arts
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div className="field-label">
              <span>Access to Resources</span>
              <span className="badge badge-neutral">{formData.Access_to_Resources}</span>
            </div>
            <div className="segmented-control" role="group" aria-label="Access to Resources">
              {['Low', 'Medium', 'High'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={formData.Access_to_Resources === opt ? 'active' : ''}
                  onClick={() => handleFieldChange('Access_to_Resources', opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="field-subtext">
              Availability of study materials, textbooks, and technology
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div className="field-label">
              <span>Parental Involvement</span>
              <span className="badge badge-neutral">{formData.Parental_Involvement}</span>
            </div>
            <div className="segmented-control" role="group" aria-label="Parental Involvement">
              {['Low', 'Medium', 'High'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={formData.Parental_Involvement === opt ? 'active' : ''}
                  onClick={() => handleFieldChange('Parental_Involvement', opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="field-subtext">
              Level of household academic support and engagement
            </div>
          </div>
        </div>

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
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
              Predicted Final Score
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
              Evaluation estimate generated by Multiple Linear Regression.
            </p>
          </div>

          {predictionResult && (
            <>
              <ScoreGauge
                score={predictionResult.rounded_score}
                exactScore={predictionResult.predicted_score}
                classification={predictionResult.classification}
              />

              <FactorChart
                contributions={predictionResult.contributions}
                baseline={predictionResult.baseline_intercept}
                reconstructedScore={predictionResult.reconstructed_score}
              />
            </>
          )}
        </div>

        <div className="card">
          {predictionResult && (
            <WhatIfInsights scenarios={predictionResult.what_if_analysis} />
          )}
        </div>
      </div>
      )}
    </div>
  );
}

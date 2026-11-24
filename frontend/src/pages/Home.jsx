import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart2, CheckCircle2, Sliders, Layers, Sparkles, ShieldAlert } from 'lucide-react';
import { fetchMetadata } from '../api/client';
import StatCard from '../components/StatCard';
import LoadingState from '../components/LoadingState';

export default function Home() {
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetchMetadata()
      .then((data) => {
        if (isMounted) {
          setMetadata(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div>
      <section style={{
        padding: '56px 0 40px 0',
        textAlign: 'center',
        maxWidth: '820px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'inline-flex', gap: '8px', marginBottom: '20px' }}>
          <span className="badge badge-neutral">
            <Sparkles size={13} color="var(--color-primary)" />
            Machine Learning Engineering
          </span>
          <span className="badge badge-neutral">
            Dual Predictive Modules
          </span>
        </div>

        <h1 style={{ marginBottom: '20px', color: 'var(--color-main-text)' }}>
          Student Performance Score Predictor
        </h1>

        <p style={{
          fontSize: '17px',
          lineHeight: '26px',
          color: 'var(--color-muted-text)',
          marginBottom: '32px',
          maxWidth: '680px',
          margin: '0 auto 32px'
        }}>
          Predict examination scores with an 8-feature Multiple Linear Regression pipeline and assess student support requirements through an independent UCI-derived Academic Risk classifier.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <Link to="/predict" className="btn btn-primary btn-pill" style={{ padding: '12px 28px', fontSize: '15px' }}>
            <span>Predict Exam Score</span>
            <ArrowRight size={16} />
          </Link>
          <Link to="/risk-assessment" className="btn btn-secondary btn-pill" style={{ padding: '12px 26px', fontSize: '15px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={16} color="var(--color-primary)" />
            <span>Academic Risk Screening</span>
          </Link>
          <Link to="/insights" className="btn btn-secondary btn-pill" style={{ padding: '12px 26px', fontSize: '15px' }}>
            <span>View Analytics</span>
            <BarChart2 size={16} />
          </Link>
        </div>
      </section>

      {metadata && (
        <section style={{ marginTop: '24px', marginBottom: '48px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Production Model Specifications</h2>
              <p style={{ fontSize: '13px', color: 'var(--color-muted-text)' }}>
                8-feature Linear Regression evaluated on 80:20 held-out test split
              </p>
            </div>
            <span className="badge badge-strong">
              Model Active
            </span>
          </div>

          <div className="grid-4">
            <StatCard
              label="Evaluation R² Score"
              value={metadata.evaluation_metrics.r2_score}
              subtext="Explained variance ratio"
            />
            <StatCard
              label="Mean Absolute Error"
              value={`${metadata.evaluation_metrics.mae} pts`}
              subtext="Average point deviation"
            />
            <StatCard
              label="Root Mean Squared Error"
              value={`${metadata.evaluation_metrics.rmse} pts`}
              subtext="Standard deviation of residuals"
            />
            <StatCard
              label="Cleaned Training Size"
              value={metadata.training_samples.toLocaleString()}
              subtext="Student cohort records"
            />
          </div>
        </section>
      )}

      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px', textAlign: 'center' }}>
          Core System Capabilities
        </h2>

        <div className="grid-3">
          <div className="card" style={{ padding: '24px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-tint)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <Sliders size={20} />
            </div>
            <h3 style={{ marginBottom: '8px', fontSize: '16px' }}>8-Factor Score Estimation</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', lineHeight: '20px' }}>
              Synthesizes study hours, attendance, previous scores, sleep, extracurriculars, tutoring sessions, resource access, and parental involvement.
            </p>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-tint)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <ShieldAlert size={20} />
            </div>
            <h3 style={{ marginBottom: '8px', fontSize: '16px' }}>Early-Warning Risk Screening</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', lineHeight: '20px' }}>
              Identifies students who may require targeted support before examination cycles using an independent UCI Mathematics dataset model.
            </p>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-tint)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <CheckCircle2 size={20} />
            </div>
            <h3 style={{ marginBottom: '8px', fontSize: '16px' }}>Decomposition & What-If</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', lineHeight: '20px' }}>
              Decomposes scores into exact mathematical feature contributions and simulates actionable adjustments like added study time or tutoring.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
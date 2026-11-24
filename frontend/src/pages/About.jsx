import React from 'react';
import { BookOpen, Cpu, ShieldCheck, ExternalLink, Code2, ShieldAlert } from 'lucide-react';

export default function About() {
  const steps = [
    { title: '1. Dataset Collection & Separation', desc: 'Acquisition of two distinct educational datasets: Student Performance Factors for score estimation, and the UCI Mathematics dataset for early-stage academic risk screening.' },
    { title: '2. Preprocessing & Encoding Pipelines', desc: 'Inspection of distributions, bounded scaling for numeric indicators, one-hot encoding for categorical variables, and strict exclusion of post-period grades from risk models.' },
    { title: '3. Exploratory Data Analysis', desc: 'Analysis of score distributions, class imbalances (32.9% failing in UCI), inter-feature correlations, and bivariate trends.' },
    { title: '4. Dual Estimator Modeling', desc: 'Training an 8-feature Multiple Linear Regression pipeline for score prediction and a class-weighted Logistic Regression classifier with baseline comparison for risk screening.' },
    { title: '5. Model Evaluation & Benchmarking', desc: 'Validation using holdout test sets and 5-fold cross-validation measuring MAE, RMSE, R², Balanced Accuracy, ROC-AUC, PR-AUC, and confusion matrices against dummy baselines.' },
    { title: '6. Backend API Integration', desc: 'FastAPI services providing endpoints for prediction, mathematical feature contribution decomposition, what-if simulations, and profile sampling.' },
    { title: '7. Interactive Dashboard & Explainability', desc: 'Responsive React frontend with live slider fill synchronization, non-stigmatizing risk assessments, and transparent model limitations.' }
  ];

  const technologies = [
    { category: 'Machine Learning', items: 'Scikit-learn (LinearRegression, LogisticRegression), NumPy, Pandas, Joblib' },
    { category: 'Backend API', items: 'FastAPI, Uvicorn, Pydantic' },
    { category: 'Frontend UI', items: 'React 18, Vite, React Router DOM' },
    { category: 'Data Visualization', items: 'Recharts, Lucide React' },
    { category: 'Styling & Typography', items: 'CSS Custom Properties, Plus Jakarta Sans, Inter' }
  ];

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', lineHeight: '38px', marginBottom: '8px' }}>
          About ScorePredict
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--color-muted-text)' }}>
          Academic engineering project documentation, dual-module system architecture, and machine learning methodology.
        </p>
      </div>

      <section className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <BookOpen size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Problem Statement & Objectives</h2>
        </div>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '12px' }}>
          Academic performance is influenced by a complex interplay of study habits, support structures, and individual background. Students and educators often lack accessible, data-driven analytical tools to observe how quantifiable factors—such as attendance consistency, weekly study investment, and past failures—relate to academic outcomes.
        </p>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)' }}>
          ScorePredict addresses this challenge by providing two complementary, independent machine learning pipelines: an explainable 8-feature Multiple Linear Regression model predicting continuous examination scores, and an early-warning Logistic Regression classifier identifying students who would benefit from targeted academic support.
        </p>
      </section>

      <section className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Cpu size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Engineering Methodology</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                marginTop: '8px',
                flexShrink: 0
              }} />
              <div>
                <strong style={{ fontSize: '14px', color: 'var(--color-main-text)' }}>{st.title}: </strong>
                <span style={{ fontSize: '13px', color: 'var(--color-muted-text)' }}>{st.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Code2 size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Technology Stack</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {technologies.map((t, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 14px',
                backgroundColor: 'var(--color-page-bg)',
                borderRadius: 'var(--radius-control)',
                fontSize: '13px'
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--color-main-text)' }}>{t.category}</span>
              <span style={{ color: 'var(--color-muted-text)' }}>{t.items}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <ShieldCheck size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Model 1: Student Performance Factors (Regression)</h2>
        </div>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
          The score estimation model utilizes the publicly accessible <strong>Student Performance Factors</strong> dataset authored by Lai Nguyen (6,607 student profiles). It is trained using 8 key features to predict continuous examination performance on a 0–100 scale.
        </p>
        <a
          href="https://www.kaggle.com/datasets/lainguyn123/student-performance-factors"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <span>View Kaggle Dataset</span>
          <ExternalLink size={14} />
        </a>
      </section>

      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <ShieldAlert size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Model 2: UCI Student Performance (Risk Screening)</h2>
        </div>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
          The early-warning risk screening model utilizes the benchmark <strong>UCI Student Performance (Mathematics)</strong> dataset authored by Paulo Cortez (2008). Containing 395 secondary students with a natural 32.9% failure prevalence, it evaluates pre-examination factors to identify candidates for proactive academic support.
        </p>
        <a
          href="https://archive.ics.uci.edu/dataset/320/student+performance"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <span>View UCI Repository</span>
          <ExternalLink size={14} />
        </a>
      </section>
    </div>
  );
}
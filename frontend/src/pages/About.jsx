import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowDown,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  HardDrive,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow
} from 'lucide-react';
import TechLogo from '../components/TechLogo';

export default function About() {
  const corePillars = [
    {
      icon: Target,
      title: 'Student Score Prediction',
      tag: 'Core Pipeline',
      tagClass: 'badge-strong',
      description: 'Uses supervised machine learning to estimate examination scores from student-related academic and behavioural inputs.'
    },
    {
      icon: ShieldAlert,
      title: 'Academic Risk Detection',
      tag: 'Experimental Feature',
      tagClass: 'badge-ontrack',
      description: 'Uses classification techniques to identify students who may require additional academic support based on early academic indicators.'
    }
  ];

  const objectives = [
    {
      icon: Database,
      text: 'Apply machine learning to educational performance data.'
    },
    {
      icon: BarChart3,
      text: 'Explore predictive modelling for examination outcomes.'
    },
    {
      icon: ShieldAlert,
      text: 'Develop an early academic-risk classification system.'
    },
    {
      icon: Workflow,
      text: 'Build a complete ML pipeline from data preparation to deployment.'
    },
    {
      icon: Layers,
      text: 'Integrate trained models into a web application.'
    },
    {
      icon: ShieldCheck,
      text: 'Demonstrate responsible use of predictive systems in education.'
    }
  ];

  const architectureLayers = [
    {
      icon: Layers,
      name: 'Frontend',
      detail: 'Collects user inputs and displays prediction results.'
    },
    {
      icon: FileCode2,
      name: 'Backend',
      detail: 'Handles requests, validates input data, and communicates with saved machine-learning models.'
    },
    {
      icon: Cpu,
      name: 'Machine Learning',
      detail: 'Processes student-related features and generates predictions.'
    },
    {
      icon: HardDrive,
      name: 'Model Storage',
      detail: 'Uses Joblib to save and load trained pipelines without retraining for every request.'
    }
  ];

  const timelineSteps = [
    { step: '01', title: 'Dataset Collection', detail: 'Obtain structured educational datasets.' },
    { step: '02', title: 'Data Inspection', detail: 'Understand data structures, feature types, and target variables.' },
    { step: '03', title: 'Preprocessing', detail: 'Clean invalid records, scale numerical features, and encode categorical variables where required.' },
    { step: '04', title: 'Model Development', detail: 'Build regression and classification pipelines using Scikit-learn.' },
    { step: '05', title: 'Model Evaluation', detail: 'Evaluate the trained models using appropriate testing procedures.' },
    { step: '06', title: 'Model Serialization', detail: 'Save trained pipelines using Joblib.' },
    { step: '07', title: 'Backend Integration', detail: 'Connect the saved models with FastAPI.' },
    { step: '08', title: 'Frontend Development', detail: 'Integrate the backend with a responsive React interface.' },
    { step: '09', title: 'Testing', detail: 'Verify application functionality and model API behaviour.' }
  ];

  const datasets = [
    {
      name: 'Student Performance Factors',
      source: 'Kaggle',
      purpose: 'Used for: Examination score prediction.',
      size: 'Cleaned dataset: 6,606 records.',
      badge: 'Primary Score Dataset',
      badgeClass: 'badge-strong'
    },
    {
      name: 'UCI Student Performance',
      source: 'UCI Machine Learning Repository',
      purpose: 'Used for: Academic-risk classification.',
      size: 'Dataset: 395 student records.',
      badge: 'Risk Screening Benchmark',
      badgeClass: 'badge-neutral'
    },
    {
      name: 'Statistics Quest',
      source: 'Statistics Quest (Licence: CC0-1.0)',
      purpose: 'Used only in the additional synthetic-data research experiment (separate from the main production models).',
      size: 'Dataset: 400 synthetic records.',
      badge: 'Synthetic Research Data',
      badgeClass: 'badge-ontrack'
    }
  ];

  const techGroups = [
    {
      title: 'Machine Learning and Data Science',
      items: [
        { id: 'python', name: 'Python', desc: 'Primary programming language for the machine-learning pipeline.' },
        { id: 'pandas', name: 'Pandas', desc: 'Dataset loading, inspection, cleaning, and manipulation.' },
        { id: 'numpy', name: 'NumPy', desc: 'Numerical operations and data processing.' },
        { id: 'scikit', name: 'Scikit-learn', desc: 'Machine-learning algorithms, preprocessing, pipelines, and model evaluation.' },
        { id: 'joblib', name: 'Joblib', desc: 'Saving and loading trained machine-learning models.' }
      ]
    },
    {
      title: 'Backend Development',
      items: [
        { id: 'fastapi', name: 'FastAPI', desc: 'Provides backend endpoints for prediction and application communication.' },
        { id: 'uvicorn', name: 'Uvicorn', desc: 'Runs the FastAPI application server.' },
        { id: 'pydantic', name: 'Pydantic', desc: 'Validates incoming API request data.' }
      ]
    },
    {
      title: 'Frontend Development',
      items: [
        { id: 'react', name: 'React', desc: 'Builds the interactive application interface.' },
        { id: 'vite', name: 'Vite', desc: 'Frontend development and build tooling.' },
        { id: 'router', name: 'React Router', desc: 'Handles frontend page navigation.' },
        { id: 'recharts', name: 'Recharts', desc: 'Provides data visualization components used by the application.' }
      ]
    },
    {
      title: 'Testing and Development Tools',
      items: [
        { id: 'pytest', name: 'Pytest', desc: 'Automated backend and model API testing.' },
        { id: 'git', name: 'Git', desc: 'Version control and source-code management.' },
        { id: 'runbat', name: 'run.bat', desc: 'Windows startup script for running the project.' }
      ]
    }
  ];

  const responsiblePrinciples = [
    'Predictions are estimates and are not guaranteed academic outcomes.',
    'Machine-learning associations do not establish causation.',
    'Dataset limitations can affect model generalization.',
    'Synthetic data should not be mistaken for real-world validation.',
    'Academic-risk predictions should support educators rather than replace their judgement.',
    'More representative, consented educational data is necessary for broader real-world validation.'
  ];

  return (
    <div className="about-page">
      <section className="card about-section about-hero-card">
        <div>
          <span className="badge badge-neutral" style={{ marginBottom: '12px', color: 'var(--color-primary)', fontWeight: 600 }}>
            <Sparkles size={13} color="var(--color-primary)" />
            Educational Machine Learning Platform
          </span>
          <h1 style={{ fontSize: '34px', lineHeight: '40px', marginBottom: '10px' }}>
            About ScorePredict AI
          </h1>
          <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '14px', lineHeight: '24px' }}>
            Making Student Performance Prediction Smarter Through Machine Learning.
          </p>
          <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '10px' }}>
            ScorePredict AI is an educational machine-learning platform designed to explore student examination performance and identify potential academic risks using data-driven predictive models.
          </p>
          <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '20px' }}>
            The project combines machine learning, data processing, backend development, and a modern web interface to demonstrate how artificial intelligence can be applied to educational data.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/predict" className="btn btn-primary" style={{ padding: '9px 18px', fontSize: '13px' }}>
              <span>Open Score Predictor</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/insights" className="btn btn-secondary" style={{ padding: '9px 18px', fontSize: '13px' }}>
              <span>Explore Statistical Insights</span>
            </Link>
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--color-page-bg)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-card)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <svg viewBox="0 0 280 185" width="100%" style={{ maxWidth: '280px' }} aria-hidden="true">
            <rect x="14" y="14" width="252" height="157" rx="10" fill="#FFFFFF" stroke="#E6E3F0" strokeWidth="1.5" />
            <line x1="34" y1="145" x2="246" y2="145" stroke="#E6E3F0" strokeWidth="1.5" />
            <line x1="34" y1="36" x2="34" y2="145" stroke="#E6E3F0" strokeWidth="1.5" />
            <rect x="46" y="108" width="14" height="37" rx="3" fill="#D9D2F6" />
            <rect x="70" y="92" width="14" height="53" rx="3" fill="#B9ADEF" />
            <rect x="94" y="84" width="14" height="61" rx="3" fill="#8C77E6" />
            <rect x="118" y="68" width="14" height="77" rx="3" fill="#5B3FD6" />
            <path d="M150 124 L236 52" stroke="#5B3FD6" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
            <circle cx="158" cy="118" r="4.5" fill="#FFFFFF" stroke="#5B3FD6" strokeWidth="2" />
            <circle cx="182" cy="96" r="4.5" fill="#FFFFFF" stroke="#5B3FD6" strokeWidth="2" />
            <circle cx="206" cy="76" r="4.5" fill="#FFFFFF" stroke="#5B3FD6" strokeWidth="2" />
            <circle cx="232" cy="56" r="5" fill="#5B3FD6" />
            <rect x="150" y="28" width="90" height="22" rx="6" fill="#EEEAFB" />
            <text x="195" y="42" textAnchor="middle" fill="#5B3FD6" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">ML PIPELINE</text>
          </svg>
          <span style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '10px', textAlign: 'center' }}>
            End-to-end educational analytics from structured records to live web inference
          </span>
        </div>
      </section>

      <section className="about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <BookOpen size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>About the Project</h2>
        </div>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', marginBottom: '16px', maxWidth: '820px' }}>
          ScorePredict AI was developed to bridge academic datasets and practical software deployment—transforming student indicators into clear predictions without hiding behind opaque workflows.
        </p>
        <div className="about-grid-2">
          {corePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="about-hover-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                      <Icon size={17} />
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{pillar.title}</h3>
                  </div>
                  <span className={`badge ${pillar.tagClass}`} style={{ fontSize: '11px', fontWeight: 600 }}>
                    {pillar.tag}
                  </span>
                </div>
                <p style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--color-muted-text)' }}>
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Target size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Project Objectives</h2>
        </div>
        <div className="about-grid-3">
          {objectives.map((obj, idx) => {
            const Icon = obj.icon;
            return (
              <div key={idx} className="about-hover-card" style={{ padding: '16px', gap: '10px' }}>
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
                  <Icon size={16} />
                </div>
                <p style={{ fontSize: '13px', lineHeight: '20px', fontWeight: 500, color: 'var(--color-main-text)' }}>
                  {obj.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <GitBranch size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>How the System Is Built</h2>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '20px' }}>
          Layered full-stack data flow connecting interactive user inputs to serialized Scikit-learn pipelines.
        </p>

        <div className="about-arch-canvas" style={{ marginBottom: '20px' }}>
          <div className="about-arch-node">Student Inputs</div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-node">React Frontend</div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-node about-arch-node-primary">
            FastAPI
            <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-muted-text)', marginTop: '2px' }}>
              Pydantic Input Validation
            </div>
          </div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-node">Scikit-learn Models (Joblib)</div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-branch">
            <div className="about-arch-node" style={{ minWidth: 0, width: '100%' }}>
              Score Model
            </div>
            <div className="about-arch-node" style={{ minWidth: 0, width: '100%' }}>
              Risk Model
            </div>
          </div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-node">Prediction Output</div>
          <ArrowDown size={16} color="var(--color-primary)" />
          <div className="about-arch-node about-arch-node-primary">React UI</div>
        </div>

        <div className="about-grid-2">
          {architectureLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <div key={layer.name} style={{
                padding: '14px 16px',
                backgroundColor: 'var(--color-page-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-control)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon size={15} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-main-text)', marginBottom: '2px' }}>
                    {layer.name}
                  </div>
                  <div style={{ fontSize: '13px', lineHeight: '19px', color: 'var(--color-muted-text)' }}>
                    {layer.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Workflow size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Development Methodology</h2>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '18px' }}>
          Nine-stage engineering lifecycle from dataset acquisition to verified API and frontend integration.
        </p>

        <div className="about-timeline">
          {timelineSteps.map((item) => (
            <div key={item.step} className="about-timeline-item">
              <span className="tabular-nums" style={{
                width: '30px',
                height: '30px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {item.step}
              </span>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-main-text)' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
                  {item.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Database size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Datasets Overview</h2>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '16px' }}>
          Three independent public and synthetic sources kept strictly separated by purpose; benchmark and synthetic records are not verified institutional student observations.
        </p>
        <div className="about-grid-3">
          {datasets.map((ds) => (
            <div key={ds.name} className="about-hover-card" style={{ justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <span className={`badge ${ds.badgeClass}`} style={{ fontSize: '11px', fontWeight: 600, marginBottom: '10px' }}>
                  {ds.badge}
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{ds.name}</h3>
                <div style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '8px' }}>
                  Source: {ds.source}
                </div>
                <p style={{ fontSize: '13px', lineHeight: '19px', color: 'var(--color-muted-text)' }}>
                  {ds.purpose}
                </p>
              </div>
              <div style={{
                paddingTop: '10px',
                borderTop: '1px solid var(--color-border)',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--color-main-text)'
              }}>
                {ds.size}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Cpu size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Complete Technology Stack</h2>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginBottom: '22px' }}>
          Core libraries, frameworks, and developer tools verified in the ScorePredict AI repository.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {techGroups.map((group) => (
            <div key={group.title}>
              <h3 style={{
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                marginBottom: '12px',
                paddingBottom: '6px',
                borderBottom: '1px solid var(--color-border)'
              }}>
                {group.title}
              </h3>
              <div className="about-tech-grid">
                {group.items.map((tech) => (
                  <div key={tech.id} className="about-hover-card" style={{ padding: '16px', flexDirection: 'row', alignItems: 'flex-start', gap: '12px' }}>
                    <TechLogo id={tech.id} />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-main-text)', marginBottom: '3px' }}>
                        {tech.name}
                      </div>
                      <p style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--color-muted-text)' }}>
                        {tech.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card about-section">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <ShieldCheck size={20} color="var(--color-status-strong-text)" />
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Responsible Use of Predictive AI</h2>
        </div>

        <div className="about-grid-2" style={{ marginBottom: '16px' }}>
          {responsiblePrinciples.map((point, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              backgroundColor: 'var(--color-page-bg)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-control)'
            }}>
              <CheckCircle2 size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span style={{ fontSize: '13px', lineHeight: '19px', color: 'var(--color-main-text)' }}>
                {point}
              </span>
            </div>
          ))}
        </div>

        <div style={{
          backgroundColor: 'var(--color-primary-tint)',
          borderLeft: '3px solid var(--color-primary)',
          borderRadius: '0 8px 8px 0',
          padding: '14px 18px',
          fontSize: '13px',
          lineHeight: '20px',
          fontWeight: 500,
          color: 'var(--color-main-text)'
        }}>
          &ldquo;ScorePredict AI aims to demonstrate how machine learning can support educational understanding while keeping human judgement at the centre of academic decisions.&rdquo;
        </div>
      </section>

      <section className="card about-section" style={{ textAlign: 'center', padding: '28px 24px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '10px' }}>
          Building the Future of Data-Driven Education
        </h2>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', maxWidth: '680px', margin: '0 auto 8px' }}>
          ScorePredict AI brings together machine learning, data processing, backend engineering, and frontend development in one educational technology project.
        </p>
        <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted-text)', maxWidth: '680px', margin: '0 auto 20px' }}>
          The goal is to demonstrate the practical application of predictive modelling while understanding its capabilities, limitations, and responsible use.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/predict" className="btn btn-primary btn-pill" style={{ padding: '10px 24px', fontSize: '14px' }}>
            <span>Try Score Predictor</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/insights" className="btn btn-secondary btn-pill" style={{ padding: '10px 22px', fontSize: '14px' }}>
            <span>View Model Insights</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

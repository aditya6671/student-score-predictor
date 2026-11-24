import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Predict from './pages/Predict';
import RiskAssessment from './pages/RiskAssessment';
import Insights from './pages/Insights';
import About from './pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/predict" element={<Predict />} />
              <Route path="/risk-assessment" element={<RiskAssessment />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </main>
        <footer style={{
          borderTop: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          padding: '24px',
          textAlign: 'center',
          fontSize: '13px',
          color: 'var(--color-muted-text)'
        }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <span>ScorePredict — Dual-Module Academic Engineering System</span>
            <span>Model 1: Linear Regression (Score Prediction) | Model 2: Logistic Regression (Academic Risk Screening)</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
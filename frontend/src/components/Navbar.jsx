import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header style={{
      backgroundColor: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '0 24px',
        height: '68px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: 'var(--color-primary-tint)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)'
          }}>
            <GraduationCap size={22} />
          </div>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '19px',
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: 'var(--color-main-text)'
          }}>
            ScorePredict
          </span>
        </Link>

        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          <NavLink
            to="/"
            style={({ isActive }) => ({
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-primary)' : 'var(--color-muted-text)',
              transition: 'color 0.15s ease'
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/predict"
            style={({ isActive }) => ({
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-primary)' : 'var(--color-muted-text)',
              transition: 'color 0.15s ease'
            })}
          >
            Predict Score
          </NavLink>
          <NavLink
            to="/risk-assessment"
            style={({ isActive }) => ({
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-primary)' : 'var(--color-muted-text)',
              transition: 'color 0.15s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            })}
          >
            <span>Risk Assessment</span>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '999px',
              backgroundColor: 'var(--color-status-ontrack-bg)',
              color: 'var(--color-status-ontrack-text)',
              letterSpacing: '0.02em'
            }}>
              Experimental
            </span>
          </NavLink>
          <NavLink
            to="/insights"
            style={({ isActive }) => ({
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-primary)' : 'var(--color-muted-text)',
              transition: 'color 0.15s ease'
            })}
          >
            Insights
          </NavLink>
          <NavLink
            to="/about"
            style={({ isActive }) => ({
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-primary)' : 'var(--color-muted-text)',
              transition: 'color 0.15s ease'
            })}
          >
            About
          </NavLink>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/predict" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '13px' }}>
            Try Predictor
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="mobile-menu-btn"
            style={{
              padding: '6px',
              color: 'var(--color-main-text)',
              borderRadius: '6px'
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-main-text)' }}
          >
            Home
          </Link>
          <Link
            to="/predict"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-main-text)' }}
          >
            Predict Score
          </Link>
          <Link
            to="/risk-assessment"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-primary)' }}
          >
            Academic Risk Assessment (Experimental)
          </Link>
          <Link
            to="/insights"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-main-text)' }}
          >
            Insights
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-main-text)' }}
          >
            About
          </Link>
        </div>
      )}
    </header>
  );
}
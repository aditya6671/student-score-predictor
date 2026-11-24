import React from 'react';

export default function ScoreGauge({ score = 0, exactScore = 0, classification = 'Typical Score Range' }) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const radius = 80;
  const strokeWidth = 14;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedScore / 100);

  const getStatusClass = (cls) => {
    if (cls === 'Higher Score Range' || cls === 'Strong') return 'badge-strong';
    if (cls === 'Typical Score Range' || cls === 'On Track') return 'badge-ontrack';
    if (cls === 'Lower Score Range') return 'badge-neutral';
    return 'badge-atrisk';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '220px', height: '125px', margin: '0 auto 12px' }}>
        <svg
          viewBox="0 0 200 115"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>

        <div style={{
          position: 'absolute',
          bottom: '0',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
            <span
              className="tabular-nums"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '46px',
                lineHeight: 1,
                fontWeight: 700,
                color: 'var(--color-main-text)'
              }}
            >
              {clampedScore}
            </span>
            <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-muted-text)' }}>
              / 100
            </span>
          </div>
          <span
            className="tabular-nums"
            style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '2px' }}
          >
            Exact: {exactScore.toFixed(2)}
          </span>
        </div>
      </div>

      <div style={{ marginTop: '8px', marginBottom: '20px' }}>
        <span className={`badge ${getStatusClass(classification)}`} style={{ padding: '6px 14px', fontSize: '13px' }}>
          {classification}
        </span>
      </div>

      <div style={{
        width: '100%',
        backgroundColor: 'var(--color-page-bg)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-control)',
        padding: '12px 14px'
      }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-muted-text)', marginBottom: '8px', letterSpacing: '0.04em' }}>
          DESCRIPTIVE SCORE RANGES (TRAINING COHORT)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-status-strong-text)' }}></span>
              <span>Higher Score Range</span>
            </span>
            <span className="tabular-nums" style={{ color: 'var(--color-muted-text)', fontWeight: 500 }}>
              75 – 100
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-status-ontrack-text)' }}></span>
              <span>Typical Score Range</span>
            </span>
            <span className="tabular-nums" style={{ color: 'var(--color-muted-text)', fontWeight: 500 }}>
              60 – 74
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-muted-text)' }}></span>
              <span>Lower Score Range</span>
            </span>
            <span className="tabular-nums" style={{ color: 'var(--color-muted-text)', fontWeight: 500 }}>
              50 – 59
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-status-atrisk-text)' }}></span>
              <span>Outside Observed Range</span>
            </span>
            <span className="tabular-nums" style={{ color: 'var(--color-muted-text)', fontWeight: 500 }}>
              &lt; 50 or &gt; 100
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

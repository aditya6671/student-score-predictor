import React from 'react';

export default function FactorChart({
  contributions = [],
  baseline = 66.93,
  reconstructedScore = 0
}) {
  const maximumAbsoluteContribution = contributions.length > 0
    ? Math.max(...contributions.map((c) => Math.abs(c.contribution)))
    : 0;

  return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ marginBottom: '14px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-main-text)' }}>
          Where the Score Comes From
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
          Each factor's contribution to the predicted score based on the fitted regression model.
        </p>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 14px',
        backgroundColor: 'var(--color-page-bg)',
        borderRadius: 'var(--radius-control)',
        border: '1px solid var(--color-border)',
        marginBottom: '16px',
        fontSize: '13px'
      }}>
        <span style={{ color: 'var(--color-muted-text)', fontWeight: 500 }}>
          Model Baseline (Intercept)
        </span>
        <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--color-main-text)' }}>
          {baseline.toFixed(2)} pts
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {contributions.map((item) => {
          const isPositive = item.contribution >= 0;
          const halfPct = maximumAbsoluteContribution > 0
            ? Math.min(50, (Math.abs(item.contribution) / maximumAbsoluteContribution) * 50)
            : 0;

          return (
            <div key={item.feature}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                <span style={{ fontWeight: 500, color: 'var(--color-main-text)' }}>
                  {item.display_name}
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontWeight: 600,
                    color: isPositive ? 'var(--color-primary)' : '#B42B3A'
                  }}
                >
                  {isPositive ? `+${item.contribution.toFixed(2)}` : item.contribution.toFixed(2)} pts
                </span>
              </div>

              <div style={{
                position: 'relative',
                height: '8px',
                backgroundColor: 'var(--color-page-bg)',
                borderRadius: '4px',
                border: '1px solid var(--color-border)',
                overflow: 'hidden',
                display: 'flex'
              }}>
                <div style={{ width: '50%', display: 'flex', justifyContent: 'flex-end' }}>
                  {!isPositive && (
                    <div style={{
                      height: '100%',
                      width: `${(halfPct / 50) * 100}%`,
                      backgroundColor: '#B42B3A',
                      borderRadius: '4px 0 0 4px',
                      transition: 'width 0.4s ease'
                    }} />
                  )}
                </div>

                <div style={{
                  position: 'absolute',
                  left: '50%',
                  top: 0,
                  bottom: 0,
                  width: '1px',
                  backgroundColor: 'var(--color-border)',
                  zIndex: 1
                }} />

                <div style={{ width: '50%', display: 'flex', justifyContent: 'flex-start' }}>
                  {isPositive && (
                    <div style={{
                      height: '100%',
                      width: `${(halfPct / 50) * 100}%`,
                      backgroundColor: 'var(--color-primary)',
                      borderRadius: '0 4px 4px 0',
                      transition: 'width 0.4s ease'
                    }} />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{
        position: 'relative',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '10px',
        color: 'var(--color-muted-text)',
        marginTop: '4px',
        paddingRight: '2px',
        paddingLeft: '2px'
      }}>
        <span>Negative influence</span>
        <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>Zero</span>
        <span>Positive influence</span>
      </div>

      <div style={{
        marginTop: '12px',
        paddingTop: '12px',
        borderTop: '1px solid var(--color-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '13px'
      }}>
        <span style={{ color: 'var(--color-muted-text)' }}>
          Mathematical Total (Baseline + Contributions)
        </span>
        <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
          {reconstructedScore.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

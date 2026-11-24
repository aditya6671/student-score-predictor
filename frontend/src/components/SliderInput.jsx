import React from 'react';

export default function SliderInput({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  subtext,
  onChange,
  id
}) {
  const numMin = Number(min);
  const numMax = Number(max);
  const numVal = Number(value);
  const fillPercentage = numMax > numMin
    ? Math.max(0, Math.min(100, ((numVal - numMin) / (numMax - numMin)) * 100))
    : 0;

  return (
    <div style={{ marginBottom: '20px' }}>
      <div className="field-label">
        <label htmlFor={id} style={{ cursor: 'pointer' }}>
          {label}
        </label>
        <span
          className="tabular-nums"
          style={{
            backgroundColor: 'var(--color-primary-tint)',
            color: 'var(--color-primary)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-badge)',
            fontSize: '13px',
            fontWeight: 600
          }}
        >
          {value} {unit}
        </span>
      </div>

      <input
        type="range"
        id={id}
        min={numMin}
        max={numMax}
        step={step}
        value={numVal}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-slider"
        style={{
          background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${fillPercentage}%, var(--color-border) ${fillPercentage}%, var(--color-border) 100%)`
        }}
        aria-valuemin={numMin}
        aria-valuemax={numMax}
        aria-valuenow={numVal}
      />

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '11px',
        color: 'var(--color-muted-text)',
        marginTop: '4px'
      }}>
        <span className="tabular-nums">{numMin} {unit}</span>
        <span className="tabular-nums">{numMax} {unit}</span>
      </div>

      {subtext && <div className="field-subtext">{subtext}</div>}
    </div>
  );
}

import React from 'react';

export default function StatCard({ label, value, subtext, icon: Icon, unit = '' }) {
  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-muted-text)' }}>
          {label}
        </span>
        {Icon && (
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            backgroundColor: 'var(--color-primary-tint)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon size={18} />
          </div>
        )}
      </div>
      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
        <span
          className="tabular-nums"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '28px',
            fontWeight: 700,
            color: 'var(--color-main-text)'
          }}
        >
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: '13px', color: 'var(--color-muted-text)', fontWeight: 500 }}>
            {unit}
          </span>
        )}
      </div>
      {subtext && (
        <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '4px' }}>
          {subtext}
        </div>
      )}
    </div>
  );
}

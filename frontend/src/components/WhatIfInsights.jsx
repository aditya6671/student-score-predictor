import React from 'react';
import {
  BookOpen,
  UserCheck,
  GraduationCap,
  Moon,
  Users,
  Layers,
  HeartHandshake,
  Award,
  Info,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

export default function WhatIfInsights({ scenarios = [] }) {
  const getIcon = (scenarioId) => {
    switch (scenarioId) {
      case 'study_plus_1':
        return <BookOpen size={16} />;
      case 'attendance_plus_5':
        return <UserCheck size={16} />;
      case 'previous_plus_1':
        return <GraduationCap size={16} />;
      case 'sleep_plus_1':
        return <Moon size={16} />;
      case 'tutoring_plus_1':
        return <Users size={16} />;
      case 'resources_upgrade':
        return <Layers size={16} />;
      case 'parental_upgrade':
        return <HeartHandshake size={16} />;
      case 'extracurricular_toggle':
        return <Award size={16} />;
      default:
        return <Info size={16} />;
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)' }}>
          What-if Insights
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--color-muted-text)', marginTop: '2px' }}>
          Explore how changing individual factors affects the model's predicted score.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {scenarios.map((item) => {
          const diff = item.score_difference;
          const isPositive = diff > 0;
          const isNegative = diff < 0;

          return (
            <div
              key={item.scenario_id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-control)',
                padding: '12px 14px',
                transition: 'border-color 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-primary-tint)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {getIcon(item.scenario_id)}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-main-text)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>
                      {item.change_description}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div
                    className="tabular-nums"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: isPositive
                        ? 'var(--color-status-strong-text)'
                        : isNegative
                        ? 'var(--color-status-atrisk-text)'
                        : 'var(--color-muted-text)'
                    }}
                  >
                    {isPositive && <TrendingUp size={13} />}
                    {isNegative && <TrendingDown size={13} />}
                    {!isPositive && !isNegative && <Minus size={13} />}
                    <span>{isPositive ? `+${diff.toFixed(2)}` : diff.toFixed(2)} pts</span>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '11px', color: 'var(--color-muted-text)' }}>
                    Est: {item.modified_score.toFixed(2)}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--color-muted-text)', marginTop: '8px', lineHeight: '16px' }}>
                {item.description}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{
        marginTop: '16px',
        padding: '12px 14px',
        backgroundColor: 'var(--color-page-bg)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-control)',
        display: 'flex',
        gap: '10px',
        alignItems: 'flex-start'
      }}>
        <Info size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--color-muted-text)' }}>
          <strong style={{ color: 'var(--color-main-text)', display: 'block', marginBottom: '2px' }}>
            Model Note
          </strong>
          Predictions and what-if shifts are statistical estimates derived from historical dataset patterns. They describe model behavior and do not guarantee individual examination outcomes.
        </div>
      </div>
    </div>
  );
}

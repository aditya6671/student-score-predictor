import React from 'react';

export default function TechLogo({ id }) {
  const icons = {
    python: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8V6h4v.7H6.6S4 6.4 4 10.6s2.3 4.1 2.3 4.1h1.4v-2s-.1-2.3 2.2-2.3h4s2.1 0 2.1-2.1V4.6S16.3 2 11.9 2zm-1.6 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z" fill="#3776AB" />
        <path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8V18h-4v-.7h5.5s2.6.3 2.6-3.9-2.3-4.1-2.3-4.1h-1.4v2s.1 2.3-2.2 2.3h-4s-2.1 0-2.1 2.1v3.7s-.3 2.6 4.1 2.6zm1.6-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z" fill="#E6B800" />
      </svg>
    ),
    pandas: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="6" y="3" width="2.6" height="6.5" rx="0.6" fill="#150458" />
        <rect x="6" y="13.5" width="2.6" height="6.5" rx="0.6" fill="#150458" />
        <rect x="6" y="10.4" width="2.6" height="2.2" rx="0.6" fill="#E70488" />
        <rect x="10.7" y="6" width="2.6" height="12" rx="0.6" fill="#150458" />
        <rect x="15.4" y="4" width="2.6" height="6.5" rx="0.6" fill="#150458" />
        <rect x="15.4" y="14.5" width="2.6" height="6.5" rx="0.6" fill="#150458" />
        <rect x="15.4" y="11.4" width="2.6" height="2.2" rx="0.6" fill="#FFCA00" />
      </svg>
    ),
    numpy: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <polygon points="12,2.5 20.5,7 12,11.5 3.5,7" fill="#4DABCF" />
        <polygon points="3.5,7 12,11.5 12,21.5 3.5,17" fill="#4D77CF" />
        <polygon points="20.5,7 12,11.5 12,21.5 20.5,17" fill="#2A4D9B" />
        <text x="12" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">N</text>
      </svg>
    ),
    scikit: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="9.5" cy="14" r="6" fill="#3499CD" opacity="0.9" />
        <circle cx="15" cy="10" r="5" fill="#F89939" opacity="0.92" />
        <path d="M5 17c4-4 9-6 14-6.5" stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    ),
    joblib: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="4.5" rx="1.5" fill="#5B3FD6" />
        <rect x="4.5" y="9.5" width="15" height="10" rx="1.5" fill="#EEEAFB" stroke="#5B3FD6" strokeWidth="1.5" />
        <rect x="9" y="12.8" width="6" height="2.2" rx="1" fill="#5B3FD6" />
      </svg>
    ),
    fastapi: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#05998B" />
        <path d="M13 6L7.5 13h4l-1 5 6-7h-4l.5-5z" fill="#FFFFFF" />
      </svg>
    ),
    uvicorn: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#2D8659" />
        <path d="M7.5 8.5v4.8c0 2.5 2 4.2 4.5 4.2s4.5-1.7 4.5-4.2V8.5h-2.3v4.7c0 1.3-.9 2.2-2.2 2.2s-2.2-.9-2.2-2.2V8.5H7.5z" fill="#FFFFFF" />
      </svg>
    ),
    pydantic: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" fill="#E92063" />
        <path d="M8.8 12.2l2.1 2.2 4.3-4.6" stroke="#FFFFFF" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    react: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="#0EA5E9" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#0EA5E9" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#0EA5E9" strokeWidth="1.4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#0EA5E9" strokeWidth="1.4" transform="rotate(120 12 12)" />
      </svg>
    ),
    vite: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <polygon points="12,20.5 3.5,5.5 12,8 20.5,5.5" fill="#646CFF" />
        <polygon points="13.8,3.5 9.6,12 12.2,12 10.6,18 16.2,9.8 13.4,9.8" fill="#FFCA28" />
      </svg>
    ),
    router: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="6.5" cy="7" r="2.5" fill="#CA4245" />
        <circle cx="6.5" cy="17" r="2.5" fill="#CA4245" />
        <circle cx="17.5" cy="12" r="2.5" fill="#17142B" />
        <path d="M9 7.8l6 3.2M9 16.2l6-3.2" stroke="#5E5A75" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    recharts: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="4" y="13" width="3.2" height="7" rx="0.8" fill="#5B3FD6" />
        <rect x="9.5" y="9" width="3.2" height="11" rx="0.8" fill="#8C77E6" />
        <rect x="15" y="5" width="3.2" height="15" rx="0.8" fill="#5B3FD6" />
        <path d="M4.5 9.5L11 6l5.5-2" stroke="#1F7A4D" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    pytest: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="4" y="4" width="4.2" height="16" rx="1" fill="#0A9EDC" />
        <rect x="9.9" y="4" width="4.2" height="11.5" rx="1" fill="#77B900" />
        <rect x="15.8" y="4" width="4.2" height="7.5" rx="1" fill="#F29F05" />
      </svg>
    ),
    git: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="5" y="5" width="14" height="14" rx="2.5" transform="rotate(45 12 12)" fill="#F05032" />
        <circle cx="12" cy="9" r="1.4" fill="#FFFFFF" />
        <circle cx="12" cy="15" r="1.4" fill="#FFFFFF" />
        <circle cx="15" cy="12" r="1.4" fill="#FFFFFF" />
        <path d="M12 10.4v3.2M12.8 9.8l1.4 1.4" stroke="#FFFFFF" strokeWidth="1.3" />
      </svg>
    ),
    runbat: (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="#17142B" />
        <path d="M7.5 10l3 2.3-3 2.3M12 14.8h4.5" stroke="#8C77E6" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  };

  return (
    <div style={{
      width: '38px',
      height: '38px',
      borderRadius: '8px',
      backgroundColor: 'var(--color-page-bg)',
      border: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }}>
      {icons[id] || null}
    </div>
  );
}

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Service Unavailable',
  message = 'Unable to communicate with the backend. Please ensure the server is active.',
  onRetry
}) {
  return (
    <div className="card" style={{
      padding: '32px 24px',
      textAlign: 'center',
      maxWidth: '480px',
      margin: '40px auto'
    }}>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-status-atrisk-bg)',
        color: 'var(--color-status-atrisk-text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px'
      }}>
        <AlertCircle size={24} />
      </div>
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-main-text)', marginBottom: '8px' }}>
        {title}
      </h3>
      <p style={{ fontSize: '14px', color: 'var(--color-muted-text)', lineHeight: '20px', marginBottom: '20px' }}>
        {message}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-primary" style={{ padding: '8px 18px' }}>
          <RefreshCw size={15} />
          Retry Connection
        </button>
      )}
    </div>
  );
}

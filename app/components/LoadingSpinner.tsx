import React from 'react';

export default function LoadingSpinner() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '300px', width: '100%' }}>
      <svg 
        className="football-spinner animate-spin" 
        width="64" height="64" viewBox="0 0 24 24" 
        fill="none" stroke="var(--primary)" strokeWidth="1.5" 
        strokeLinecap="round" strokeLinejoin="round"
        style={{ animationDuration: '1.5s' }}
      >
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 12l3.5-2.5"/>
        <path d="M12 12l-3.5-2.5"/>
        <path d="M12 12v4"/>
        <path d="M15.5 9.5l1.5-3"/>
        <path d="M8.5 9.5l-1.5-3"/>
        <path d="M12 16l-2.5 3"/>
        <path d="M12 16l2.5 3"/>
        <polygon points="12,10 14,11.5 13,14 11,14 10,11.5" fill="var(--primary)"/>
      </svg>
      <p style={{ marginTop: '1rem', color: 'var(--primary)', fontWeight: 'bold', letterSpacing: '2px' }}>LOADING...</p>
    </div>
  );
}

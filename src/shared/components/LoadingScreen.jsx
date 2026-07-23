import React from 'react';

export const LoadingScreen = () => {
  return (
    <div style={styles.container}>
      <div style={styles.spinner}></div>
      <p style={styles.text}>Preparing workspace...</p>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#0a0b10', // Deep dark theme background
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '4px solid rgba(99, 102, 241, 0.1)', // Subtle Indigo background ring
    borderTop: '4px solid #6366f1', // Vibrant Indigo spinner arc
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  text: {
    marginTop: '16px',
    color: '#9ca3af', // Soft gray text color
    fontSize: '14px',
    fontWeight: 500,
    letterSpacing: '0.025em',
  },
};

// Simple global keyframes declaration injection
const styleTag = document.createElement('style');
styleTag.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleTag);

import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[Error Boundary Caught]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.container}>
          <h2 style={styles.heading}>Something went wrong</h2>
          <p style={styles.subtext}>
            An unexpected crash occurred. Try refreshing the page or contact support.
          </p>
          <button style={styles.button} onClick={() => window.location.reload()}>
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#0a0b10',
    color: '#ffffff',
    fontFamily: 'Inter, system-ui, sans-serif',
    padding: '24px',
    textAlign: 'center',
  },
  heading: {
    fontSize: '24px',
    fontWeight: 600,
    marginBottom: '8px',
    color: '#ef4444', // Red alert
  },
  subtext: {
    fontSize: '14px',
    color: '#9ca3af',
    marginBottom: '24px',
    maxWidth: '400px',
    lineHeight: 1.5,
  },
  button: {
    backgroundColor: '#6366f1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};

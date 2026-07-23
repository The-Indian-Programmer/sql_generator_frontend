import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QueryHistoryTable } from '../features/history/QueryHistoryTable';
import { api } from '../services/api';

export const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [schemas, setSchemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadHistoryData = async () => {
    setLoading(true);
    try {
      const [histResp, schemasResp] = await Promise.all([
        api.get('/api/v1/queries/history'),
        api.get('/api/v1/schemas'),
      ]);
      setHistory(histResp.data);
      setSchemas(schemasResp.data);
    } catch (err) {
      console.error('Failed to retrieve query histories logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistoryData();
  }, []);

  const handleDeleteHistory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this query execution log?')) {
      return;
    }
    try {
      await api.delete(`/api/v1/queries/history/${id}`);
      setHistory(history.filter((h) => h.id !== id));
    } catch (err) {
      alert('Failed to remove history record.');
    }
  };

  const handleReRun = (item) => {
    // Redirect user back to terminal workspace and pass the query parameters in state
    navigate('/query', { state: { reRunItem: item } });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Query History Logs</h1>
        <p style={styles.subtitle}>Audit past natural language queries, response execution latencies, and transaction statuses.</p>
      </header>

      {loading ? (
        <div style={styles.loaderArea}>
          <div style={styles.loader}></div>
          <p>Retrieving query execution logs...</p>
        </div>
      ) : (
        <QueryHistoryTable
          history={history}
          schemas={schemas}
          onDelete={handleDeleteHistory}
          onReRun={handleReRun}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '15px',
    color: '#9ca3af',
    margin: 0,
  },
  loaderArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 0',
    color: '#9ca3af',
    gap: '12px',
  },
  loader: {
    width: '32px',
    height: '32px',
    border: '3px solid rgba(99, 102, 241, 0.1)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};
export default HistoryPage;

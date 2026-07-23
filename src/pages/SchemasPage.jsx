import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SchemaUpload } from '../features/schema/SchemaUpload';
import { SchemaList } from '../features/schema/SchemaList';
import { api } from '../services/api';

export const SchemasPage = () => {
  const [schemas, setSchemas] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchSchemas = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/v1/schemas');
      setSchemas(response.data);
    } catch (err) {
      console.error('Failed to load database schemas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemas();
  }, []);

  const handleUploadSuccess = (newSchema) => {
    setSchemas([newSchema, ...schemas]);
  };

  const handleDeleteSchema = async (id) => {
    if (!window.confirm('Are you sure you want to delete this database schema? This will remove all parsed columns and tables.')) {
      return;
    }
    try {
      await api.delete(`/api/v1/schemas/${id}`);
      setSchemas(schemas.filter((s) => s.id !== id));
    } catch (err) {
      alert('Failed to delete schema.');
    }
  };

  const handleSelectSchema = (schema) => {
    navigate(`/schemas/${schema.id}`);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Database Schemas</h1>
        <p style={styles.subtitle}>Upload your SQL schema DDL files to extract structure metadata.</p>
      </header>

      {/* Upload Widget */}
      <SchemaUpload onUploadSuccess={handleUploadSuccess} />

      {/* Schemas List panel */}
      {loading ? (
        <div style={styles.loaderArea}>
          <div style={styles.loader}></div>
          <p>Loading database schemas registry...</p>
        </div>
      ) : (
        <SchemaList
          schemas={schemas}
          onSelectSchema={handleSelectSchema}
          onDeleteSchema={handleDeleteSchema}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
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
export default SchemasPage;

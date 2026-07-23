import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Database, Calendar } from 'lucide-react';
import { SchemaDetails } from '../features/schema/SchemaDetails';
import { api } from '../services/api';

export const SchemaDetailPage = () => {
  const { id } = useParams();
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        const response = await api.get(`/api/v1/schemas/${id}`);
        setSchema(response.data);
      } catch (err) {
        console.error('Failed to fetch schema details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchema();
  }, [id]);

  if (loading) {
    return (
      <div style={styles.loaderArea}>
        <div style={styles.loader}></div>
        <p>Loading schema overview details...</p>
      </div>
    );
  }

  if (!schema) {
    return (
      <div style={styles.errorArea}>
        <h2>Schema not found</h2>
        <Link to="/schemas" style={styles.backBtn}>
          <ArrowLeft size={16} />
          <span>Back to Schemas</span>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(schema.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <Link to="/schemas" style={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Schemas</span>
        </Link>

        <div style={styles.titleRow}>
          <div style={styles.dbIconBg}>
            <Database size={24} style={styles.dbIcon} />
          </div>
          <div>
            <h1 style={styles.title}>{schema.name}</h1>
            <p style={styles.subtitle}>{schema.description || 'No description provided.'}</p>
          </div>
        </div>

        <div style={styles.metaRow}>
          <span style={styles.metaBadge}>Current Version: {schema.current_version}</span>
          <span style={styles.metaDate}>Uploaded: {formattedDate}</span>
        </div>
      </header>

      {/* Render core columns and metadata tables details */}
      <SchemaDetails schema={schema} />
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
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: '#9ca3af',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: 500,
    width: 'fit-content',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  dbIconBg: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dbIcon: {
    color: '#6366f1',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 4px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: 0,
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '13px',
    color: '#6b7280',
    borderBottom: '1px solid #1f222f',
    paddingBottom: '20px',
  },
  metaBadge: {
    color: '#34d399',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    padding: '2px 8px',
    borderRadius: '4px',
    fontWeight: 600,
  },
  metaDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  loaderArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '400px',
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
  errorArea: {
    textAlign: 'center',
    padding: '80px 0',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#6366f1',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    marginTop: '16px',
  },
};
export default SchemaDetailPage;

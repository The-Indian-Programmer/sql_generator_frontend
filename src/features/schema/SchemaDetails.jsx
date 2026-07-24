import React, { useState, useEffect } from 'react';
import { Database, Key, Link as LinkIcon, Info, HelpCircle } from 'lucide-react';
import { api } from '../../services/api';

export const SchemaDetails = ({ schema }) => {
  const [tables, setTables] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [summary, setSummary] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMetadata = async () => {
      setLoading(true);
      try {
        // 1. Fetch tables
        const tablesResp = await api.get(`/api/v1/schemas/${schema.id}/tables`);
        setTables(tablesResp.data);
        if (tablesResp.data.length > 0) {
          setSelectedTable(tablesResp.data[0]);
        }

        // 2. Fetch relationships
        const relsResp = await api.get(`/api/v1/schemas/${schema.id}/relationships`);
        setRelationships(relsResp.data);

        // 3. Fetch summary
        const summaryResp = await api.get(`/api/v1/schemas/${schema.id}/summary`);
        setSummary(summaryResp.data.summary_text);
      } catch (err) {
        console.error('Failed to load schema metadata:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetadata();
  }, [schema.id]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Fetching database metadata structures...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Upper AI Summary Section */}
      {summary && (
        <div style={styles.summaryBox}>
          <div style={styles.summaryHeader}>
            <Info size={16} style={styles.summaryIcon} />
            <span style={styles.summaryTitle}>AI Schema Overview</span>
          </div>
          <pre style={styles.summaryPre}>{summary}</pre>
        </div>
      )}

      <div style={styles.workspace}>
        {/* Left Side: Tables Navigation List */}
        <aside style={styles.sidePanel}>
          <h3 style={styles.panelTitle}>Tables ({tables.length})</h3>
          <div style={styles.tableList}>
            {tables.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTable(t)}
                style={selectedTable?.name === t.name ? { ...styles.tableItem, ...styles.tableItemActive } : styles.tableItem}
              >
                <Database size={14} />
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Right Side: Columns details and Relationships */}
        <div style={styles.detailsContent}>
          {selectedTable ? (
            <div style={styles.tableDetails}>
              <h3 style={styles.detailTitle}>
                Columns in <span style={styles.tableNameHighlight}>{selectedTable.name}</span>
              </h3>
              
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tr}>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Attributes</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTable.columns.map((c) => (
                    <tr key={c.id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.columnNameArea}>
                          {c.is_primary && <Key size={14} style={styles.pkIcon} title="Primary Key" />}
                          <span style={c.is_primary ? styles.columnNamePk : styles.columnName}>{c.name}</span>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.typeBadge}>{c.data_type}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.attrList}>
                          {!c.nullable && <span style={styles.notNullBadge}>NOT NULL</span>}
                          {c.is_unique && <span style={styles.uniqueBadge}>UNIQUE</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Joins mapped to selected table */}
              {relationships.filter(r => r.local_table === selectedTable.name).length > 0 && (
                <div style={styles.relsSection}>
                  <h4 style={styles.relsTitle}>Relationships (Foreign Keys)</h4>
                  <div style={styles.relsList}>
                    {relationships
                      .filter(r => r.local_table === selectedTable.name)
                      .map((r) => (
                        <div key={r.id} style={styles.relCard}>
                          <LinkIcon size={14} style={styles.relIcon} />
                          <span style={styles.relText}>
                            <strong>{r.local_column}</strong> references <strong>{r.foreign_table}.{r.foreign_column}</strong>
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={styles.noTableSelected}>
              <HelpCircle size={32} />
              <p>Select a table to inspect columns and attributes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '60px 0',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid rgba(99, 102, 241, 0.1)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '12px',
  },
  loadingText: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    margin: 0,
  },
  summaryBox: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '24px',
  },
  summaryHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  summaryIcon: {
    color: '#6366f1',
  },
  summaryTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  summaryPre: {
    backgroundColor: 'var(--bg-primary)',
    padding: '16px',
    borderRadius: '8px',
    color: '#34d399', // Green text for terminal-like feel
    fontFamily: 'SFMono-Regular, Consolas, Monaco, monospace',
    fontSize: '13px',
    overflowX: 'auto',
    margin: 0,
    lineHeight: 1.5,
    border: '1px solid var(--border-color)',
  },
  workspace: {
    display: 'flex',
    gap: '24px',
    height: '500px',
  },
  sidePanel: {
    width: '220px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  panelTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    padding: '16px 20px',
    borderBottom: '1px solid var(--border-color)',
    margin: 0,
  },
  tableList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  tableItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '10px 14px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  tableItemActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    color: 'var(--text-primary)',
    fontWeight: 500,
  },
  detailsContent: {
    flex: 1,
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '24px',
    overflowY: 'auto',
  },
  tableDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  detailTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: 0,
  },
  tableNameHighlight: {
    color: '#6366f1',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '14px',
  },
  columnNameArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  pkIcon: {
    color: '#f59e0b',
  },
  columnName: {
    color: 'var(--text-primary)',
  },
  columnNamePk: {
    color: '#f59e0b',
    fontWeight: 600,
  },
  typeBadge: {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border-color)',
    padding: '2px 8px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '12px',
  },
  attrList: {
    display: 'flex',
    gap: '8px',
  },
  notNullBadge: {
    fontSize: '10px',
    fontWeight: 600,
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: '1px 6px',
    borderRadius: '4px',
  },
  uniqueBadge: {
    fontSize: '10px',
    fontWeight: 600,
    color: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    padding: '1px 6px',
    borderRadius: '4px',
  },
  relsSection: {
    marginTop: '16px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px',
  },
  relsTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 12px 0',
  },
  relsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  relCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    padding: '12px 16px',
    borderRadius: '8px',
  },
  relIcon: {
    color: 'var(--text-tertiary)',
  },
  relText: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  noTableSelected: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    color: 'var(--text-tertiary)',
    gap: '12px',
  },
};

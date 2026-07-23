import React, { useState } from 'react';
import { Search, Play, Trash2, Calendar, Database, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

export const QueryHistoryTable = ({ history, schemas, onDelete, onReRun }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [schemaFilter, setSchemaFilter] = useState('all');

  const filteredHistory = history.filter((h) => {
    const matchesSearch = h.executed_sql.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          h.user_question.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || h.execution_status === statusFilter;
    const matchesSchema = schemaFilter === 'all' || h.schema_id === schemaFilter;

    return matchesSearch && matchesStatus && matchesSchema;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 size={16} style={{ color: '#10b981' }} title="Success" />;
      case 'failed':
        return <XCircle size={16} style={{ color: '#ef4444' }} title="Failed" />;
      case 'blocked':
        return <ShieldAlert size={16} style={{ color: '#f59e0b' }} title="Blocked" />;
      default:
        return null;
    }
  };

  const getStatusLabelStyle = (status) => {
    switch (status) {
      case 'success':
        return { color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)' };
      case 'failed':
        return { color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' };
      case 'blocked':
        return { color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.1)' };
      default:
        return {};
    }
  };

  return (
    <div style={styles.container}>
      {/* Filters bar */}
      <div style={styles.filtersBar}>
        <div style={styles.searchWrapper}>
          <Search size={16} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search queries or questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.selectsWrapper}>
          <select
            value={schemaFilter}
            onChange={(e) => setSchemaFilter(e.target.value)}
            style={styles.select}
          >
            <option value="all">All Schemas</option>
            {schemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={styles.select}
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {/* History table */}
      {filteredHistory.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No matching history logs found.</p>
        </div>
      ) : (
        <div style={styles.tableScroll}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tr}>
                <th style={styles.th}>Date & Schema</th>
                <th style={styles.th}>NL Prompt / Question</th>
                <th style={styles.th}>Executed SQL Statement</th>
                <th style={styles.th}>Metrics</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => {
                const schemaName = schemas.find((s) => s.id === item.schema_id)?.name || 'Unknown';
                const formattedDate = new Date(item.created_at).toLocaleString();
                return (
                  <tr key={item.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.schemaCol}>
                        <div style={styles.dateText}>{formattedDate}</div>
                        <div style={styles.schemaBadge}>
                          <Database size={10} />
                          <span>{schemaName}</span>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.questionText}>{item.user_question}</span>
                    </td>
                    <td style={styles.td}>
                      <pre style={styles.sqlPre}>
                        <code>{item.executed_sql}</code>
                      </pre>
                    </td>
                    <td style={styles.td}>
                      {item.execution_status === 'success' ? (
                        <div style={styles.metricsCol}>
                          <span>{item.row_count} rows</span>
                          <span style={styles.latencyText}>{item.execution_time_ms} ms</span>
                        </div>
                      ) : (
                        <span style={{ color: '#6b7280' }}>—</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <div style={{ ...styles.statusBadge, ...getStatusLabelStyle(item.execution_status) }}>
                        {getStatusIcon(item.execution_status)}
                        <span style={styles.statusText}>{item.execution_status}</span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionsCell}>
                        {item.execution_status === 'success' && (
                          <button
                            style={styles.reRunBtn}
                            onClick={() => onReRun(item)}
                            title="Load query in terminal"
                          >
                            <Play size={14} fill="#ffffff" />
                          </button>
                        )}
                        <button
                          style={styles.deleteBtn}
                          onClick={() => onDelete(item.id)}
                          title="Delete history entry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  filtersBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    flex: 1,
    minWidth: '260px',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: '#6b7280',
  },
  searchInput: {
    width: '100%',
    padding: '10px 14px 10px 40px',
    backgroundColor: '#11131c',
    border: '1px solid #1f222f',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none',
  },
  selectsWrapper: {
    display: 'flex',
    gap: '12px',
  },
  select: {
    padding: '10px 14px',
    backgroundColor: '#11131c',
    border: '1px solid #1f222f',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
  },
  emptyState: {
    backgroundColor: '#11131c',
    border: '1px solid #1f222f',
    borderRadius: '12px',
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
  },
  tableScroll: {
    overflowX: 'auto',
    borderRadius: '12px',
    border: '1px solid #1f222f',
    backgroundColor: '#11131c',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '14px 16px',
    borderBottom: '1px solid #1f222f',
    fontSize: '12px',
    fontWeight: 600,
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  td: {
    padding: '16px',
    borderBottom: '1px solid #1f222f',
    fontSize: '13px',
    color: '#ffffff',
  },
  tr: {
    borderBottom: '1px solid #1f222f',
  },
  schemaCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  dateText: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  schemaBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '10px',
    color: '#6366f1',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px',
    width: 'fit-content',
  },
  questionText: {
    color: '#d1d5db',
    fontSize: '13px',
  },
  sqlPre: {
    margin: 0,
    padding: '8px 12px',
    backgroundColor: '#0a0b10',
    borderRadius: '6px',
    color: '#34d399',
    fontFamily: 'monospace',
    fontSize: '12px',
    overflowX: 'auto',
    maxWidth: '320px',
  },
  metricsCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  latencyText: {
    fontSize: '11px',
    color: '#6b7280',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
  },
  statusText: {
    lineHeight: 1,
  },
  actionsCell: {
    display: 'flex',
    gap: '8px',
  },
  reRunBtn: {
    backgroundColor: '#10b981',
    border: 'none',
    borderRadius: '4px',
    color: '#ffffff',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: 'transparent',
    border: '1px solid #ef4444',
    borderRadius: '4px',
    color: '#ef4444',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
};
export default QueryHistoryTable;

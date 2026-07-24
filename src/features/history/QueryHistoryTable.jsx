import React, { useState } from 'react';
import { Search, Play, Trash2, Calendar, Database, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

export const QueryHistoryTable = ({ history, schemas, onDelete, onReRun }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [schemaFilter, setSchemaFilter] = useState('all');

  const filteredHistory = history.filter((h) => {
    const matchesSearch = h.executed_sql.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          h.user_question.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSchema = schemaFilter === 'all' || h.schema_id === schemaFilter;

    return matchesSearch && matchesSchema;
  });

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
                <th style={styles.th}>Generated SQL Statement</th>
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
                      <div style={styles.actionsCell}>
                        <button
                          style={styles.reRunBtn}
                          onClick={() => onReRun(item)}
                          title="Load query in terminal"
                        >
                          <Play size={14} fill="#ffffff" />
                        </button>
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
    color: 'var(--text-secondary)',
  },
  searchInput: {
    width: '100%',
    padding: '10px 14px 10px 40px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  selectsWrapper: {
    display: 'flex',
    gap: '12px',
  },
  select: {
    padding: '10px 14px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
  },
  emptyState: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '40px',
    textAlign: 'center',
    color: 'var(--text-tertiary)',
  },
  tableScroll: {
    overflowX: 'auto',
    borderRadius: '12px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
  },
  td: {
    padding: '16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '13px',
    color: 'var(--text-primary)',
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
  },
  schemaCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  dateText: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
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
    color: 'var(--text-primary)',
    fontSize: '13px',
  },
  sqlPre: {
    margin: 0,
    padding: '8px 12px',
    backgroundColor: 'var(--bg-primary)',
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
    color: 'var(--text-tertiary)',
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

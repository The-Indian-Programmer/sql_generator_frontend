import React from 'react';
import { Copy, FileSpreadsheet, Check } from 'lucide-react';

export const ExecutionResultTable = ({ result }) => {
  const [copied, setCopied] = React.useState(false);

  if (!result) return null;

  const { columns, rows, row_count, execution_time_ms, truncated } = result;

  const handleCopy = () => {
    const header = columns.map(c => c.name).join('\t');
    const body = rows.map(r => r.join('\t')).join('\n');
    navigator.clipboard.writeText(`${header}\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [columns.map(c => `"${c.name}"`).join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sql_result_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.meta}>
          <span style={styles.badge}>{row_count} rows resolved</span>
          <span style={styles.duration}>{execution_time_ms} ms execution latency</span>
          {truncated && <span style={styles.truncatedBadge}>TRUNCATED (MAX 1000)</span>}
        </div>

        <div style={styles.actions}>
          <button style={styles.actionBtn} onClick={handleCopy}>
            {copied ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button style={styles.actionBtn} onClick={handleExportCSV}>
            <FileSpreadsheet size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {rows.length === 0 ? (
        <div style={styles.emptyTable}>
          <p>Empty dataset returned.</p>
        </div>
      ) : (
        <div style={styles.tableScroll}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tr}>
                {columns.map((col) => (
                  <th key={col.name} style={styles.th}>
                    <div style={styles.thContent}>
                      <span style={styles.colName}>{col.name}</span>
                      <span style={styles.colType}>{col.type}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} style={styles.tr}>
                  {row.map((val, cIdx) => (
                    <td key={cIdx} style={styles.td}>
                      {val === null || val === undefined ? (
                        <span style={styles.nullText}>NULL</span>
                      ) : (
                        String(val)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#11131c',
    border: '1px solid #1f222f',
    borderRadius: '12px',
    padding: '24px',
    marginTop: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  badge: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    padding: '4px 10px',
    borderRadius: '6px',
  },
  duration: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  truncatedBadge: {
    fontSize: '11px',
    fontWeight: 700,
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: '4px 10px',
    borderRadius: '6px',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#0a0b10',
    border: '1px solid #1f222f',
    borderRadius: '6px',
    padding: '6px 12px',
    color: '#9ca3af',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  emptyTable: {
    backgroundColor: '#0a0b10',
    border: '1px solid #1f222f',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
  },
  tableScroll: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #1f222f',
    backgroundColor: '#0a0b10',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '12px 16px',
    borderBottom: '1px solid #1f222f',
    backgroundColor: '#11131c',
  },
  thContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  colName: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#ffffff',
  },
  colType: {
    fontSize: '10px',
    color: '#6b7280',
    textTransform: 'uppercase',
    fontFamily: 'monospace',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid #1f222f',
    fontSize: '13px',
    color: '#d1d5db',
    whiteSpace: 'nowrap',
  },
  tr: {
    transition: 'background-color 0.15s ease',
  },
  nullText: {
    color: '#ef4444',
    fontStyle: 'italic',
    fontWeight: 500,
  },
};
export default ExecutionResultTable;

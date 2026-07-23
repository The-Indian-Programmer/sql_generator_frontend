import React from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export const QueryWarnings = ({ warnings = [] }) => {
  if (!warnings || warnings.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <AlertTriangle size={18} style={styles.warnIcon} />
        <span style={styles.title}>Safety Warnings & Validations ({warnings.length})</span>
      </header>

      <ul style={styles.list}>
        {warnings.map((w, idx) => (
          <li key={idx} style={styles.item}>
            <ShieldAlert size={14} style={styles.itemIcon} />
            <span>{w}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    borderRadius: '12px',
    padding: '16px 20px',
    marginBottom: '24px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '10px',
  },
  warnIcon: {
    color: '#f59e0b',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#f59e0b',
  },
  list: {
    margin: 0,
    paddingLeft: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  item: {
    fontSize: '13px',
    color: '#d97706',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  itemIcon: {
    color: '#d97706',
  },
};
export default QueryWarnings;

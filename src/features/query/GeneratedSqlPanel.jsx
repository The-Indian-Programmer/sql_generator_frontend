import React, { useState } from 'react';
import { Play, Sparkles, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export const GeneratedSqlPanel = ({ result, onExecute, executing }) => {
  const [editedSql, setEditedSql] = useState(result.generated_sql);
  const [isEditing, setIsEditing] = useState(false);

  // Sync edits if generated SQL changes
  React.useEffect(() => {
    setEditedSql(result.generated_sql);
    setIsEditing(false);
  }, [result.generated_sql]);

  const handleExecute = () => {
    onExecute(editedSql);
  };

  const confidence = Math.round(result.confidence_score * 100);
  let confidenceColor = '#ef4444'; // Red
  if (confidence >= 80) confidenceColor = '#10b981'; // Green
  else if (confidence >= 50) confidenceColor = '#f59e0b'; // Yellow

  const allowed = result.execution_allowed;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerTitleArea}>
          <Sparkles size={16} style={styles.sparkIcon} />
          <span style={styles.headerTitle}>Generated Query SQL</span>
        </div>

        <div style={styles.confidenceBadge}>
          <span style={{ fontSize: '12px', color: '#9ca3af' }}>Confidence:</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: confidenceColor }}>{confidence}%</span>
        </div>
      </header>

      {/* SQL Editor Area */}
      <div style={styles.editorBox}>
        {isEditing ? (
          <textarea
            value={editedSql}
            onChange={(e) => setEditedSql(e.target.value)}
            style={styles.textarea}
          />
        ) : (
          <pre style={styles.pre}><code>{editedSql}</code></pre>
        )}
        
        <div style={styles.editorControls}>
          <button 
            style={styles.editToggle} 
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Lock & Preview' : 'Edit Query Statement'}
          </button>
        </div>
      </div>

      {/* Explanation Box */}
      <div style={styles.explanationBox}>
        <h4 style={styles.boxLabel}>AI Explanation</h4>
        <p style={styles.explanationText}>{result.explanation}</p>
      </div>

      {/* Execution panel buttons */}
      <footer style={styles.footer}>
        {!allowed ? (
          <div style={styles.blockedAlert}>
            <ShieldAlert size={16} />
            <span>Query execution blocked: contains unsafe or structural modifying commands.</span>
          </div>
        ) : (
          <button
            onClick={handleExecute}
            disabled={executing}
            style={executing ? { ...styles.executeButton, ...styles.executeButtonLoading } : styles.executeButton}
          >
            <Play size={16} fill="#ffffff" />
            <span>{executing ? 'Executing Query...' : 'Execute SELECT'}</span>
          </button>
        )}
      </footer>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#11131c',
    border: '1px solid #1f222f',
    borderRadius: '12px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #1f222f',
    paddingBottom: '14px',
  },
  headerTitleArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sparkIcon: {
    color: '#6366f1',
  },
  headerTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  confidenceBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#0a0b10',
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid #1f222f',
  },
  editorBox: {
    position: 'relative',
    backgroundColor: '#0a0b10',
    borderRadius: '8px',
    border: '1px solid #1f222f',
    overflow: 'hidden',
  },
  pre: {
    margin: 0,
    padding: '16px',
    color: '#34d399',
    fontFamily: 'SFMono-Regular, Consolas, Monaco, monospace',
    fontSize: '13px',
    overflowX: 'auto',
    lineHeight: 1.5,
    minHeight: '120px',
  },
  textarea: {
    width: '100%',
    minHeight: '120px',
    backgroundColor: '#0a0b10',
    border: 'none',
    color: '#34d399',
    fontFamily: 'SFMono-Regular, Consolas, Monaco, monospace',
    fontSize: '13px',
    padding: '16px',
    outline: 'none',
    resize: 'vertical',
    lineHeight: 1.5,
  },
  editorControls: {
    backgroundColor: 'rgba(10, 11, 16, 0.9)',
    borderTop: '1px solid #1f222f',
    padding: '8px 12px',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  editToggle: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#9ca3af',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: 500,
    outline: 'none',
  },
  explanationBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  boxLabel: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#6b7280',
    textTransform: 'uppercase',
    margin: 0,
  },
  explanationText: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: 0,
    lineHeight: 1.5,
  },
  footer: {
    marginTop: '8px',
  },
  blockedAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid #ef4444',
    color: '#ef4444',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '13px',
  },
  executeButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    backgroundColor: '#10b981', // Green for positive actions
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  executeButtonLoading: {
    backgroundColor: '#047857',
  },
};
export default GeneratedSqlPanel;

import React, { useState } from 'react';
import { Play, Sparkles, MessageSquare } from 'lucide-react';

export const QueryInput = ({ schemas, selectedSchemaId, setSelectedSchemaId, onGenerate, loading }) => {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedSchemaId) {
      alert('Please select a target database schema.');
      return;
    }
    if (!question.trim()) {
      alert('Please enter a natural language question.');
      return;
    }
    onGenerate(selectedSchemaId, question.trim());
  };

  return (
    <form style={styles.container} onSubmit={handleSubmit}>
      <div style={styles.row}>
        {/* Schema Selector */}
        <div style={styles.selectorGroup}>
          <select
            value={selectedSchemaId}
            onChange={(e) => setSelectedSchemaId(e.target.value)}
            disabled={loading}
            style={styles.select}
          >
            <option value="">-- Choose Target Schema --</option>
            {schemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (v{s.current_version})
              </option>
            ))}
          </select>
        </div>

        {/* Question Text Input */}
        <div style={styles.inputGroup}>
          <MessageSquare size={18} style={styles.inputIcon} />
          <input
            type="text"
            placeholder="Ask anything, e.g. Show me all tasks created last week..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={loading}
            style={styles.input}
          />
        </div>

        {/* Generate Action Button */}
        <button type="submit" style={styles.submitButton} disabled={loading || !selectedSchemaId || !question.trim()}>
          <Sparkles size={16} />
          <span>{loading ? 'Thinking...' : 'Compile'}</span>
        </button>
      </div>
    </form>
  );
};

const styles = {
  container: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '16px 20px',
    marginBottom: '24px',
  },
  row: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
  },
  selectorGroup: {
    width: '240px',
  },
  select: {
    width: '100%',
    padding: '12px 14px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
  },
  inputGroup: {
    flex: 1,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--text-secondary)',
  },
  input: {
    width: '100%',
    padding: '12px 16px 12px 44px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  submitButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#6366f1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};
export default QueryInput;

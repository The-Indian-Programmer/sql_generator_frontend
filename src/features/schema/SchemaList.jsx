import React, { useState } from 'react';
import { Database, Calendar, Eye, Trash2, Search, ArrowRight } from 'lucide-react';

export const SchemaList = ({ schemas, onSelectSchema, onDeleteSchema }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSchemas = schemas.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search schemas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {filteredSchemas.length === 0 ? (
        <div style={styles.emptyState}>
          <Database size={40} style={styles.emptyIcon} />
          <p style={styles.emptyText}>No schemas found.</p>
          <p style={styles.emptySubText}>Fill out details above and drop a SQL schema file to begin.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {filteredSchemas.map((schema) => {
            const formattedDate = new Date(schema.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
            return (
              <div key={schema.id} style={styles.card}>
                <div style={styles.cardInfo}>
                  <div style={styles.dbIconBg}>
                    <Database size={20} style={styles.dbIcon} />
                  </div>
                  <div>
                    <h3 style={styles.schemaName}>{schema.name}</h3>
                    <p style={styles.schemaDesc}>{schema.description || 'No description provided.'}</p>
                    <div style={styles.metaRow}>
                      <span style={styles.metaBadge}>Version {schema.current_version}</span>
                      <span style={styles.metaItem}>
                        <Calendar size={12} />
                        <span>{formattedDate}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div style={styles.actions}>
                  <button style={styles.viewButton} onClick={() => onSelectSchema(schema)}>
                    <span>View Metadata</span>
                    <ArrowRight size={14} />
                  </button>
                  <button style={styles.deleteButton} onClick={() => onDeleteSchema(schema.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--text-secondary)',
  },
  searchInput: {
    width: '100%',
    padding: '10px 14px 10px 44px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  card: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'border-color 0.2s',
  },
  cardInfo: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
  },
  dbIconBg: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dbIcon: {
    color: '#6366f1',
  },
  schemaName: {
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 4px 0',
  },
  schemaDesc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    margin: '0 0 12px 0',
    lineHeight: 1.4,
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  metaBadge: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6366f1',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    padding: '2px 8px',
    borderRadius: '4px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: 'var(--text-tertiary)',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  viewButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 14px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  deleteButton: {
    backgroundColor: 'transparent',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    color: '#ef4444',
    padding: '8px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'all 0.2s ease',
  },
  emptyState: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '48px 24px',
    textAlign: 'center',
  },
  emptyIcon: {
    color: 'var(--text-tertiary)',
    marginBottom: '16px',
  },
  emptyText: {
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 6px 0',
  },
  emptySubText: {
    fontSize: '13px',
    color: 'var(--text-tertiary)',
    margin: 0,
  },
};

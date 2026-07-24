import React, { useState } from 'react';
import { MessageSquare, Plus, Edit2, Trash2, Check, X, Terminal } from 'lucide-react';
import { useChatStore } from './chatStore';

export const ChatSidebar = ({ schemaName }) => {
  const threads = useChatStore((state) => state.threads);
  const currentThreadId = useChatStore((state) => state.currentThreadId);
  const setCurrentThreadId = useChatStore((state) => state.setCurrentThreadId);
  const renameThread = useChatStore((state) => state.renameThread);
  const deleteThread = useChatStore((state) => state.deleteThread);

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const handleStartRename = (e, thread) => {
    e.stopPropagation();
    setEditingId(thread.id);
    setEditTitle(thread.title);
  };

  const handleSaveRename = async (e, id) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      await renameThread(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleCancelRename = (e) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this conversation history thread?')) {
      await deleteThread(id);
    }
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.dbBadge}>
          <Terminal size={14} style={styles.dbIcon} />
          <span style={styles.dbName}>{schemaName || 'Select DB'}</span>
        </div>
        <button style={styles.newChatBtn} onClick={() => setCurrentThreadId(null)}>
          <Plus size={16} />
          <span>New Chat</span>
        </button>
      </div>

      <div style={styles.threadsList}>
        <div style={styles.listLabel}>Conversations</div>
        
        {threads.length === 0 ? (
          <div style={styles.emptyState}>No past chats. Start typing to compile SQL.</div>
        ) : (
          threads.map((thread) => {
            const isActive = currentThreadId === thread.id;
            const isEditing = editingId === thread.id;

            return (
              <div
                key={thread.id}
                onClick={() => !isEditing && setCurrentThreadId(thread.id)}
                style={isActive ? { ...styles.threadItem, ...styles.threadItemActive } : styles.threadItem}
              >
                <MessageSquare size={16} style={isActive ? styles.msgIconActive : styles.msgIcon} />
                
                {isEditing ? (
                  <div style={styles.editRow}>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      style={styles.editInput}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button style={styles.confirmBtn} onClick={(e) => handleSaveRename(e, thread.id)}>
                      <Check size={12} />
                    </button>
                    <button style={styles.cancelBtn} onClick={handleCancelRename}>
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span style={styles.threadTitle} title={thread.title}>
                      {thread.title}
                    </span>
                    <div style={styles.itemActions}>
                      <button style={styles.actionBtn} onClick={(e) => handleStartRename(e, thread)}>
                        <Edit2 size={12} />
                      </button>
                      <button style={styles.actionBtn} onClick={(e) => handleDelete(e, thread.id)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  header: {
    padding: '20px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    borderBottom: '1px solid var(--border-color)',
  },
  dbBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    padding: '6px 12px',
    borderRadius: '6px',
    width: '100%',
  },
  dbIcon: {
    color: '#6366f1',
  },
  dbName: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  newChatBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '10px',
    backgroundColor: 'transparent',
    border: '1px solid #6366f1',
    borderRadius: '8px',
    color: '#6366f1',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  threadsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  listLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '0 8px 8px 8px',
  },
  threadItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    color: 'var(--text-secondary)',
    transition: 'all 0.2s',
    position: 'relative',
    group: 'true',
  },
  threadItemActive: {
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
  },
  threadTitle: {
    fontSize: '13px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    flex: 1,
  },
  msgIcon: {
    color: 'var(--text-secondary)',
  },
  msgIconActive: {
    color: '#6366f1',
  },
  itemActions: {
    display: 'none',
    gap: '6px',
  },
  editRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flex: 1,
  },
  editInput: {
    flex: 1,
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid #6366f1',
    borderRadius: '4px',
    color: 'var(--text-primary)',
    fontSize: '12px',
    padding: '2px 6px',
    outline: 'none',
  },
  confirmBtn: {
    backgroundColor: '#10b981',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '4px',
    cursor: 'pointer',
  },
  cancelBtn: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '4px',
    cursor: 'pointer',
  },
  actionBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '2px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    padding: '20px 8px',
    lineHeight: 1.4,
  },
};

// CSS override injection to display edit actions on hover
const sidebarHoverStyle = document.createElement('style');
sidebarHoverStyle.textContent = `
  div[group="true"]:hover div {
    display: flex !important;
  }
`;
document.head.appendChild(sidebarHoverStyle);

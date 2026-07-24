import React, { useState, useEffect } from 'react';
import { useChatStore } from '../features/chat/chatStore';
import { ChatSidebar } from '../features/chat/ChatSidebar';
import { ChatMessageList } from '../features/chat/ChatMessageList';
import { api } from '../services/api';
import { Send, Terminal, Database } from 'lucide-react';

export const ChatWorkspacePage = () => {
  const [schemas, setSchemas] = useState([]);
  const [selectedSchemaId, setSelectedSchemaId] = useState('');
  const [question, setQuestion] = useState('');

  const currentThreadId = useChatStore((state) => state.currentThreadId);
  const messages = useChatStore((state) => state.messages);
  const loading = useChatStore((state) => state.loading);
  const sending = useChatStore((state) => state.sending);
  const error = useChatStore((state) => state.error);
  const fetchThreads = useChatStore((state) => state.fetchThreads);
  const fetchMessages = useChatStore((state) => state.fetchMessages);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const setCurrentThreadId = useChatStore((state) => state.setCurrentThreadId);

  // 1. Fetch schemas on mount
  useEffect(() => {
    const loadSchemas = async () => {
      try {
        const response = await api.get('/api/v1/schemas');
        setSchemas(response.data);
        if (response.data.length > 0) {
          const firstSchema = response.data[0];
          setSelectedSchemaId(firstSchema.id);
        }
      } catch (err) {
        console.error('Failed to load schemas in workspace:', err);
      }
    };
    loadSchemas();
  }, []);

  // 2. Fetch conversations when active schema changes
  useEffect(() => {
    if (selectedSchemaId) {
      fetchThreads(selectedSchemaId);
      setCurrentThreadId(null); // Reset chat state when switching DBs
    }
  }, [selectedSchemaId, fetchThreads, setCurrentThreadId]);

  // 3. Fetch messages when current thread changes
  useEffect(() => {
    if (currentThreadId) {
      fetchMessages(currentThreadId);
    }
  }, [currentThreadId, fetchMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedSchemaId) {
      alert('Please select a target database schema.');
      return;
    }
    if (!question.trim()) return;

    const q = question.trim();
    setQuestion('');
    await sendMessage(selectedSchemaId, q);
  };

  const selectedSchema = schemas.find((s) => s.id === selectedSchemaId);

  return (
    <div style={styles.workspaceWrapper}>
      {/* Schema selector bar */}
      <div style={styles.topSelectorBar}>
        <div style={styles.leftLabel}>
          <Database size={16} style={styles.dbSelectIcon} />
          <span style={styles.selectText}>Active Database Schema:</span>
        </div>
        <select
          value={selectedSchemaId}
          onChange={(e) => setSelectedSchemaId(e.target.value)}
          style={styles.schemaDropdown}
        >
          {schemas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} (v{s.current_version})
            </option>
          ))}
        </select>
      </div>

      <div style={styles.workspaceRow}>
        {/* Left Sidebar Threads panel */}
        <ChatSidebar schemaName={selectedSchema?.name} />

        {/* Center Chat Panel */}
        <div style={styles.chatArea}>
          {loading && messages.length === 0 ? (
            <div style={styles.loadingArea}>
              <div style={styles.spinner}></div>
              <p>Restoring conversation messages history...</p>
            </div>
          ) : (
            <ChatMessageList
              messages={messages}
              sending={sending}
            />
          )}

          {/* Textarea prompt input */}
          <div style={styles.inputArea}>
            {error && (
              <div style={{ ...styles.errorBanner, maxWidth: '880px', margin: '0 auto 12px auto' }}>
                {error}
              </div>
            )}
            <form onSubmit={handleSend} style={styles.form}>
              <input
                type="text"
                placeholder="Ask SQL assistant a question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={sending || !selectedSchemaId}
                style={styles.input}
              />
              <button
                type="submit"
                disabled={sending || !question.trim() || !selectedSchemaId}
                style={styles.sendBtn}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  workspaceWrapper: {
    display: 'flex',
    flexDirection: 'column',
    height: 'calc(100vh - 64px)', // Take up available height subtracting any top headers if present
    width: '100%',
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  topSelectorBar: {
    height: '48px',
    backgroundColor: 'var(--bg-tertiary)',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  leftLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  dbSelectIcon: {
    color: '#6366f1',
  },
  selectText: {
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  schemaDropdown: {
    padding: '4px 10px',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
  },
  workspaceRow: {
    display: 'flex',
    flexDirection: 'row',
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },
  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  loadingArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-secondary)',
    gap: '12px',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid rgba(99, 102, 241, 0.1)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  inputArea: {
    padding: '16px 24px 24px 24px',
    backgroundColor: 'var(--bg-primary)',
    borderTop: '1px solid var(--border-color)',
    flexShrink: 0,
  },
  form: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '8px 12px',
    maxWidth: '880px',
    margin: '0 auto',
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: '14px',
    padding: '8px 12px',
    outline: 'none',
  },
  sendBtn: {
    backgroundColor: '#6366f1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s',
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid #ef4444',
    color: '#ef4444',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '13px',
  },
};
export default ChatWorkspacePage;

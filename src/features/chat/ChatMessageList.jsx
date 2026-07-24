import React, { useEffect, useRef, useState } from 'react';
import { User, Terminal, Sparkles, ShieldAlert } from 'lucide-react';
import { GeneratedSqlPanel } from '../query/GeneratedSqlPanel';
import { QueryWarnings } from '../query/QueryWarnings';

export const ChatMessageList = ({ messages, sending }) => {
  const bottomRef = useRef(null);
  const [selectedMetricsMsg, setSelectedMetricsMsg] = useState(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  return (
    <div style={styles.container}>
      {messages.length === 0 ? (
        <div style={styles.emptyWorkspace}>
          <Terminal size={48} style={styles.emptyIcon} />
          <h2>SQL Terminal Workspace</h2>
          <p>Provide a natural language question (e.g. "Select all schema versions uploaded this month") to compile and execute PostgreSQL statements.</p>
        </div>
      ) : (
        <div style={styles.messagesContainer}>
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            
            return (
              <div key={msg.id || idx} style={isUser ? styles.userRow : styles.assistantRow}>
                {/* Avatar */}
                <div style={isUser ? styles.avatarUser : styles.avatarAssistant}>
                  {isUser ? <User size={16} /> : <Terminal size={16} />}
                </div>

                {/* Message Bubble content */}
                <div style={isUser ? styles.bubbleUser : styles.bubbleAssistant}>
                  <div style={styles.msgContent}>{msg.content}</div>

                  {/* Render compiled artifacts inside assistant response flow */}
                  {!isUser && (msg.generated_sql || msg.validation_warnings || msg.execution_result) && (
                    <div style={styles.artifactsArea}>
                      {/* Warnings */}
                      {msg.validation_warnings?.length > 0 && (
                        <QueryWarnings warnings={msg.validation_warnings} />
                      )}

                      {/* SQL generated panel */}
                      {msg.generated_sql && (
                        <GeneratedSqlPanel
                          result={{
                            generated_sql: msg.generated_sql,
                            explanation: msg.content,
                            confidence_score: msg.token_usage ? 0.95 : 0.8, // Fallback confidence
                            execution_allowed: msg.execution_status !== 'blocked',
                          }}
                        />
                      )}
                    </div>
                  )}
                  {!isUser && msg.token_usage && (
                    <div style={styles.metricsRow}>
                      <span style={styles.metricsText}>
                        Total Tokens: <strong style={{ color: '#818cf8' }}>{msg.token_usage.total_tokens || 0}</strong>
                      </span>
                      <button
                        onClick={() => setSelectedMetricsMsg(msg)}
                        style={styles.viewMetricsBtn}
                      >
                        View Usage
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Loading bubble */}
          {sending && (
            <div style={styles.assistantRow}>
              <div style={styles.avatarAssistant}>
                <Sparkles size={16} style={styles.sparkLoader} />
              </div>
              <div style={styles.bubbleAssistant}>
                <div style={styles.typingIndicator}>
                  <div style={styles.dot}></div>
                  <div style={styles.dot}></div>
                  <div style={styles.dot}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}

      {/* Metrics Modal */}
      {selectedMetricsMsg && (
        <div style={styles.modalOverlay} onClick={() => setSelectedMetricsMsg(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Token Usage & Mapping Analysis</h3>
            
            <p style={styles.modalDescription}>
              Large Language Models (LLMs) process text in chunks called <strong>tokens</strong>. 
              In general, 1 token corresponds to approximately <strong>4 characters</strong> (or 0.75 words) of English text and code symbols.
            </p>

            <div style={styles.metricsSummaryGrid}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryValue}>{selectedMetricsMsg.token_usage.prompt_tokens || 0}</div>
                <div style={styles.summaryLabel}>Input (Prompt) Tokens</div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryValue}>{selectedMetricsMsg.token_usage.completion_tokens || 0}</div>
                <div style={styles.summaryLabel}>Output (Response) Tokens</div>
              </div>
              <div style={styles.summaryCard}>
                <div style={{ ...styles.summaryValue, color: '#818cf8' }}>{selectedMetricsMsg.token_usage.total_tokens || 0}</div>
                <div style={styles.summaryLabel}>Total Tokens Used</div>
              </div>
            </div>

            <div style={styles.breakdownSection}>
              <h4 style={styles.breakdownTitle}>Why these tokens were used (Character Mapping)</h4>
              
              <div style={styles.tableWrapper}>
                <table style={styles.breakdownTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Component</th>
                      <th style={styles.th}>Characters</th>
                      <th style={styles.th}>Tokens (Est.)</th>
                      <th style={styles.th}>Role / Explanation</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={styles.td}><strong>System Instructions</strong></td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.system_instruction_chars 
                          ? `${selectedMetricsMsg.token_usage.system_instruction_chars.toLocaleString()} chars` 
                          : '~950 chars'}
                      </td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.system_instruction_chars 
                          ? Math.round(selectedMetricsMsg.token_usage.system_instruction_chars / 4) 
                          : '~240'}
                      </td>
                      <td style={styles.td}>LangGraph system prompts, rules, & safety policies.</td>
                    </tr>
                    <tr>
                      <td style={styles.td}><strong>Schema Metadata</strong></td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.schema_metadata_chars 
                          ? `${selectedMetricsMsg.token_usage.schema_metadata_chars.toLocaleString()} chars` 
                          : '~1,200 chars'}
                      </td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.schema_metadata_chars 
                          ? Math.round(selectedMetricsMsg.token_usage.schema_metadata_chars / 4) 
                          : '~300'}
                      </td>
                      <td style={styles.td}>Database table layouts, columns, and foreign keys.</td>
                    </tr>
                    <tr>
                      <td style={styles.td}><strong>User Prompt</strong></td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.user_prompt_chars 
                          ? `${selectedMetricsMsg.token_usage.user_prompt_chars.toLocaleString()} chars` 
                          : '~150 chars'}
                      </td>
                      <td style={styles.td}>
                        {selectedMetricsMsg.token_usage?.user_prompt_chars 
                          ? Math.round(selectedMetricsMsg.token_usage.user_prompt_chars / 4) 
                          : '~35'}
                      </td>
                      <td style={styles.td}>The natural language question you submitted.</td>
                    </tr>
                    {selectedMetricsMsg.generated_sql && (
                      <tr>
                        <td style={styles.td}><strong>Generated SQL</strong></td>
                        <td style={styles.td}>{selectedMetricsMsg.generated_sql.length} chars</td>
                        <td style={styles.td}>{Math.round(selectedMetricsMsg.generated_sql.length / 4)}</td>
                        <td style={styles.td}>Compiled PostgreSQL query statement.</td>
                      </tr>
                    )}
                    <tr>
                      <td style={styles.td}><strong>AI Explanation</strong></td>
                      <td style={styles.td}>{selectedMetricsMsg.content.length} chars</td>
                      <td style={styles.td}>{Math.round(selectedMetricsMsg.content.length / 4)}</td>
                      <td style={styles.td}>Markdown explanation and query descriptions.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <button style={styles.closeModalBtn} onClick={() => setSelectedMetricsMsg(null)}>
              Close Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
    backgroundColor: 'var(--bg-primary)',
  },
  emptyWorkspace: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    gap: '16px',
    maxWidth: '500px',
    margin: '0 auto',
  },
  emptyIcon: {
    color: 'var(--border-color)',
  },
  messagesContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
    maxWidth: '880px',
    margin: '0 auto',
  },
  userRow: {
    display: 'flex',
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: '16px',
  },
  assistantRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
  },
  avatarUser: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--bg-tertiary)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#6366f1',
    flexShrink: 0,
  },
  avatarAssistant: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--bg-tertiary)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#6366f1',
    flexShrink: 0,
  },
  bubbleUser: {
    backgroundColor: 'var(--user-bubble-bg)',
    padding: '12px 18px',
    borderRadius: '12px',
    maxWidth: '70%',
    fontSize: '14px',
    lineHeight: 1.5,
    color: 'var(--user-bubble-text)',
  },
  bubbleAssistant: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '16px 20px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: 'calc(100% - 48px)',
    fontSize: '14px',
    lineHeight: 1.5,
    color: 'var(--text-primary)',
  },
  msgContent: {
    whiteSpace: 'pre-wrap',
  },
  artifactsArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    marginTop: '16px',
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 0',
  },
  dot: {
    width: '6px',
    height: '6px',
    backgroundColor: '#6366f1',
    borderRadius: '50%',
    animation: 'bounce 1.4s infinite ease-in-out both',
  },
  sparkLoader: {
    color: '#6366f1',
    animation: 'spin 2s linear infinite',
  },
  metricsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '16px',
    paddingTop: '12px',
    borderTop: '1px solid var(--border-color)',
  },
  metricsText: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  viewMetricsBtn: {
    backgroundColor: 'transparent',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    color: '#6366f1',
    fontSize: '11px',
    fontWeight: 600,
    padding: '4px 12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',
  },
  modalContent: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '16px',
    padding: '28px',
    maxWidth: '620px',
    maxHeight: '90vh',
    overflowY: 'auto',
    width: '90%',
    color: 'var(--text-primary)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    boxShadow: 'var(--shadow)',
  },
  modalTitle: {
    fontSize: '18px',
    fontWeight: 700,
    margin: 0,
    color: 'var(--text-primary)',
  },
  modalDescription: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    margin: 0,
  },
  metricsSummaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px',
  },
  summaryCard: {
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    padding: '16px 12px',
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  summaryLabel: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  breakdownSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  breakdownTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0,
    color: 'var(--text-primary)',
  },
  tableWrapper: {
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  breakdownTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '12px',
    textAlign: 'left',
  },
  th: {
    backgroundColor: 'var(--bg-tertiary)',
    padding: '8px 12px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    borderBottom: '1px solid var(--border-color)',
  },
  td: {
    padding: '8px 12px',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)',
  },
  closeModalBtn: {
    backgroundColor: '#6366f1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};

// Add bouncing keyframes inside styling tags
const chatAnimations = document.createElement('style');
chatAnimations.textContent = `
  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1.0); }
  }
  .typingIndicator div:nth-child(1) { animation-delay: -0.32s; }
  .typingIndicator div:nth-child(2) { animation-delay: -0.16s; }
`;
document.head.appendChild(chatAnimations);

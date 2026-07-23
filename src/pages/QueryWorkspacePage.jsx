import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useGenerateQuery } from '../features/query/useGenerateQuery';
import { useExecuteQuery } from '../features/query/useExecuteQuery';
import { QueryInput } from '../features/query/QueryInput';
import { GeneratedSqlPanel } from '../features/query/GeneratedSqlPanel';
import { ExecutionResultTable } from '../features/query/ExecutionResultTable';
import { QueryWarnings } from '../features/query/QueryWarnings';
import { api } from '../services/api';
import { Sparkles, Terminal } from 'lucide-react';

export const QueryWorkspacePage = () => {
  const [schemas, setSchemas] = useState([]);
  const [selectedSchemaId, setSelectedSchemaId] = useState('');
  const [activeQuestion, setActiveQuestion] = useState('');
  
  // Generation & Execution states
  const { generate, loading: generating, error: genError } = useGenerateQuery();
  const { execute, loading: executing, error: execError } = useExecuteQuery();
  
  const [generationResult, setGenerationResult] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);

  const location = useLocation();

  // Load schemas on mount
  useEffect(() => {
    const loadSchemas = async () => {
      try {
        const response = await api.get('/api/v1/schemas');
        setSchemas(response.data);
      } catch (err) {
        console.error('Failed to load schemas in workspace:', err);
      }
    };
    loadSchemas();
  }, []);

  // Handle re-running / pre-filling from History page state redirects
  useEffect(() => {
    if (location.state?.reRunItem) {
      const { schema_id, user_question, executed_sql } = location.state.reRunItem;
      setSelectedSchemaId(schema_id);
      setActiveQuestion(user_question);
      
      // Auto pre-populate mock generation result to let user edit/execute directly
      setGenerationResult({
        generated_sql: executed_sql,
        explanation: 'Restored from query history logs.',
        confidence_score: 1.0,
        execution_allowed: true,
        warnings: [],
      });
      setExecutionResult(null);
    }
  }, [location.state]);

  const handleGenerate = async (schemaId, question) => {
    setActiveQuestion(question);
    setExecutionResult(null);
    try {
      const data = await generate(schemaId, question);
      setGenerationResult(data);
    } catch (err) {
      setGenerationResult(null);
    }
  };

  const handleExecute = async (sqlToRun) => {
    if (!generationResult) return;
    try {
      const data = await execute(
        selectedSchemaId,
        activeQuestion,
        generationResult.generated_sql,
        sqlToRun
      );
      setExecutionResult(data);
    } catch (err) {
      setExecutionResult(null);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>AI SQL Workspace</h1>
        <p style={styles.subtitle}>Ask questions in natural language and receive secure executable SQL results.</p>
      </header>

      {/* Input compiler panel */}
      <QueryInput
        schemas={schemas}
        selectedSchemaId={selectedSchemaId}
        setSelectedSchemaId={setSelectedSchemaId}
        onGenerate={handleGenerate}
        loading={generating}
      />

      {/* Workspace columns layout */}
      <div style={styles.workspaceBody}>
        {generating && (
          <div style={styles.stateOverlay}>
            <div style={styles.spinner}></div>
            <p>Translating query semantics into database AST blocks...</p>
          </div>
        )}

        {generationResult && (
          <div style={styles.resultsArea}>
            <div style={styles.topRow}>
              {/* Warnings panel */}
              {generationResult.warnings?.length > 0 && (
                <QueryWarnings warnings={generationResult.warnings} />
              )}
              
              {/* Core generated statement viewer */}
              <GeneratedSqlPanel
                result={generationResult}
                onExecute={handleExecute}
                executing={executing}
              />
            </div>

            {/* Execution results table output */}
            {executing && (
              <div style={styles.executingOverlay}>
                <div style={styles.spinner}></div>
                <p>Executing transaction cursor in read-only sandbox...</p>
              </div>
            )}

            {executionResult && (
              <ExecutionResultTable result={executionResult} />
            )}

            {(genError || execError) && (
              <div style={styles.errorBanner}>
                {genError || execError}
              </div>
            )}
          </div>
        )}

        {!generating && !generationResult && (
          <div style={styles.emptyState}>
            <Terminal size={48} style={styles.emptyIcon} />
            <h3>Terminal Ready</h3>
            <p>Choose a target database schema and ask a question to generate and execute SQL statements.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '15px',
    color: '#9ca3af',
    margin: 0,
  },
  workspaceBody: {
    position: 'relative',
    minHeight: '300px',
  },
  resultsArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  stateOverlay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 0',
    color: '#9ca3af',
    gap: '16px',
  },
  executingOverlay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    color: '#9ca3af',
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
  emptyState: {
    border: '1px dashed #1f222f',
    borderRadius: '12px',
    padding: '80px 24px',
    textAlign: 'center',
    color: '#6b7280',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#11131c',
  },
  emptyIcon: {
    color: '#1f222f',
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
export default QueryWorkspacePage;

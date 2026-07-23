import { useState, useCallback } from 'react';
import { api } from '../../services/api';

export const useExecuteQuery = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (schemaId, question, generatedSql, sqlToExecute) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/v1/queries/execute', {
        schema_id: schemaId,
        user_question: question,
        generated_sql: generatedSql,
        sql_to_execute: sqlToExecute,
      });
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'SQL query execution failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  return { execute, loading, error };
};

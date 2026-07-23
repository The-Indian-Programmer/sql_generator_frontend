import { useState, useCallback } from 'react';
import { api } from '../../services/api';

export const useGenerateQuery = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = useCallback(async (schemaId, question) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/v1/queries/generate', {
        schema_id: schemaId,
        user_question: question,
      });
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'SQL query generation failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  return { generate, loading, error };
};

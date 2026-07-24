import { create } from 'zustand';
import { api } from '../../services/api';

export const useChatStore = create((set, get) => ({
  threads: [],
  currentThreadId: null,
  messages: [],
  loading: false,
  sending: false,
  error: null,

  setThreads: (threads) => set({ threads }),
  setCurrentThreadId: (threadId) => {
    set({ currentThreadId: threadId });
    if (!threadId) {
      set({ messages: [], error: null });
    }
  },
  setMessages: (messages) => set({ messages }),
  setError: (error) => set({ error }),

  fetchThreads: async (schemaId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/v1/schemas/${schemaId}/conversations`);
      set({ threads: response.data });
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.error?.message || 'Failed to retrieve chat conversations.';
      set({ error: msg });
    } finally {
      set({ loading: false });
    }
  },

  fetchMessages: async (threadId) => {
    if (!threadId) return;
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/v1/conversations/${threadId}/messages`);
      set({ messages: response.data });
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.error?.message || 'Failed to load messages.';
      set({ error: msg });
    } finally {
      set({ loading: false });
    }
  },

  sendMessage: async (schemaId, question) => {
    const { currentThreadId, messages, threads } = get();
    set({ sending: true, error: null });

    // 1. Construct optimistic user message
    const tempUserMsgId = `temp-${Date.now()}`;
    const optimisticUserMsg = {
      id: tempUserMsgId,
      thread_id: currentThreadId || 'new',
      role: 'user',
      content: question,
      created_at: new Date().toISOString(),
    };

    set({ messages: [...messages, optimisticUserMsg] });

    try {
      let response;
      if (!currentThreadId) {
        // Start new conversation
        response = await api.post(`/api/v1/schemas/${schemaId}/conversations`, { question });
        const { thread_id, message_id, assistant_response, generated_sql, execution_result, warnings, confidence_score, token_usage, latency_ms } = response.data;
        
        // Retrieve fresh thread lists to show automatically generated title
        const threadsResp = await api.get(`/api/v1/schemas/${schemaId}/conversations`);
        
        // Update store with new thread
        set({ 
          currentThreadId: thread_id,
          threads: threadsResp.data 
        });

        // Pull full chat history to load both user prompt and assistant response
        const msgsResp = await api.get(`/api/v1/conversations/${thread_id}/messages`);
        set({ messages: msgsResp.data });
      } else {
        // Send message to existing thread
        response = await api.post(`/api/v1/conversations/${currentThreadId}/messages`, { question });
        const { thread_id, message_id, assistant_response, generated_sql, execution_result, warnings, confidence_score, token_usage, latency_ms } = response.data;
        
        // Add actual assistant response to messages list
        const assistantMsg = {
          id: message_id,
          thread_id,
          role: 'assistant',
          content: assistant_response,
          generated_sql,
          validation_warnings: warnings,
          execution_status: execution_result?.errors ? 'failed' : 'success',
          execution_result,
          token_usage,
          latency_ms,
          created_at: new Date().toISOString(),
        };

        // Replace optimistic user message with stable ID (refetch or re-map)
        const stableMsgsResp = await api.get(`/api/v1/conversations/${currentThreadId}/messages`);
        set({ messages: stableMsgsResp.data });
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.error?.message || 'Failed to send message.';
      set({ 
        error: msg,
        // Rollback optimistic message in case of failure
        messages: messages.filter(m => m.id !== tempUserMsgId)
      });
    } finally {
      set({ sending: false });
    }
  },

  renameThread: async (threadId, newTitle) => {
    try {
      const response = await api.patch(`/api/v1/conversations/${threadId}`, { title: newTitle });
      const updatedThreads = get().threads.map(t => t.id === threadId ? response.data : t);
      set({ threads: updatedThreads });
    } catch (err) {
      alert('Failed to rename conversation title.');
    }
  },

  deleteThread: async (threadId) => {
    try {
      await api.delete(`/api/v1/conversations/${threadId}`);
      const remainingThreads = get().threads.filter(t => t.id !== threadId);
      set({ threads: remainingThreads });
      
      // If we deleted the active thread, reset to a new chat session
      if (get().currentThreadId === threadId) {
        get().setCurrentThreadId(null);
      }
    } catch (err) {
      alert('Failed to delete conversation.');
    }
  }
}));

import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Settings, Key, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  
  // List of providers and their settings
  const [settings, setSettings] = useState({
    openai: { api_key: '', api_key_configured: false, is_active: false },
    gemini: { api_key: '', api_key_configured: false, is_active: false },
    groq: { api_key: '', api_key_configured: false, is_active: false }
  });

  // Toggle API key visibility state per provider
  const [showKey, setShowKey] = useState({
    openai: false,
    gemini: false,
    groq: false
  });

  // Fetch settings from backend
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/v1/llm-settings');
      
      const newSettings = {};
      response.data.forEach((item) => {
        newSettings[item.provider] = {
          api_key: item.api_key_configured ? '********' : '',
          api_key_configured: item.api_key_configured,
          is_active: item.is_active
        };
      });
      
      setSettings(newSettings);
    } catch (err) {
      logger.error('Failed to load LLM settings:', err);
      setError('Could not retrieve LLM settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Handle key changes
  const handleKeyChange = (provider, value) => {
    setSettings((prev) => ({
      ...prev,
      [provider]: {
        ...prev[provider],
        api_key: value
      }
    }));
  };

  // Toggle active provider (only one can be active)
  const handleToggleActive = async (provider) => {
    try {
      setError(null);
      setSuccessMsg(null);
      
      const current = settings[provider];
      
      // If we want to set it active but there is no key configured and no new key entered:
      if (!current.is_active && !current.api_key_configured && !current.api_key) {
        setError(`Please configure an API Key for ${provider.toUpperCase()} before activating it.`);
        return;
      }

      const payload = {
        provider,
        api_key: current.api_key === '********' ? '********' : current.api_key,
        is_active: !current.is_active
      };

      const response = await responsePut(payload);
      
      setSuccessMsg(`${provider.toUpperCase()} setting updated successfully.`);
      await fetchSettings(); // Refresh list to update all status switches
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update LLM configuration.');
    }
  };

  const responsePut = async (payload) => {
    return await api.put('/api/v1/llm-settings', payload);
  };

  // Save key and configuration details
  const handleSaveConfig = async (provider) => {
    try {
      setError(null);
      setSuccessMsg(null);
      
      const current = settings[provider];
      
      const payload = {
        provider,
        api_key: current.api_key,
        is_active: current.is_active
      };

      await responsePut(payload);
      
      setSuccessMsg(`${provider.toUpperCase()} configuration saved.`);
      await fetchSettings();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save configuration.');
    }
  };

  const toggleKeyVisibility = (provider) => {
    setShowKey((prev) => ({
      ...prev,
      [provider]: !prev[provider]
    }));
  };

  if (loading) {
    return (
      <div style={styles.loadingArea}>
        <div style={styles.spinner}></div>
        <p>Loading API Configurations...</p>
      </div>
    );
  }

  const providersMetadata = [
    { key: 'groq', name: 'Groq Cloud', defaultModel: 'Llama 3.3 (llama-3.3-70b-versatile)', color: '#f59e0b' },
    { key: 'openai', name: 'OpenAI API', defaultModel: 'GPT-4o Mini (gpt-4o-mini)', color: '#10b981' },
    { key: 'gemini', name: 'Google Gemini', defaultModel: 'Gemini 2.5 Flash (gemini-2.5-flash)', color: '#6366f1' }
  ];

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.titleWrapper}>
          <Settings size={28} style={styles.titleIcon} />
          <h1 style={styles.title}>LLM Provider Settings</h1>
        </div>
        <p style={styles.subtitle}>
          Configure your personal API keys and select the active LLM provider. Only one provider can be active at a time.
        </p>
      </header>

      {error && (
        <div style={styles.errorAlert}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div style={styles.successAlert}>
          <Check size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      <div style={styles.providersGrid}>
        {providersMetadata.map((provider) => {
          const config = settings[provider.key] || { api_key: '', api_key_configured: false, is_active: false };
          return (
            <div 
              key={provider.key} 
              style={config.is_active ? { ...styles.card, ...styles.cardActive } : styles.card}
            >
              <div style={styles.cardHeader}>
                <div style={styles.providerInfo}>
                  <div style={{ ...styles.iconBg, backgroundColor: `${provider.color}15`, color: provider.color }}>
                    <Key size={20} />
                  </div>
                  <div>
                    <h2 style={styles.providerName}>{provider.name}</h2>
                    <span style={styles.modelLabel}>Default Model: {provider.defaultModel}</span>
                  </div>
                </div>

                {/* Status Switch Toggle */}
                <div style={styles.switchWrapper}>
                  <span style={config.is_active ? styles.statusLabelActive : styles.statusLabelInactive}>
                    {config.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button 
                    onClick={() => handleToggleActive(provider.key)}
                    style={config.is_active ? { ...styles.switch, ...styles.switchOn } : styles.switch}
                  >
                    <div style={config.is_active ? { ...styles.switchKnob, ...styles.switchKnobOn } : styles.switchKnob}></div>
                  </button>
                </div>
              </div>

              {/* Form Input area */}
              <div style={styles.cardContent}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>API Secret Key</label>
                  <div style={styles.inputWrapper}>
                    <input 
                      type={showKey[provider.key] ? 'text' : 'password'}
                      value={config.api_key}
                      onChange={(e) => handleKeyChange(provider.key, e.target.value)}
                      placeholder={config.api_key_configured ? '••••••••••••••••' : 'Enter API Key...'}
                      style={styles.input}
                    />
                    <button 
                      type="button" 
                      onClick={() => toggleKeyVisibility(provider.key)}
                      style={styles.visibilityBtn}
                    >
                      {showKey[provider.key] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div style={styles.cardFooter}>
                  <button 
                    onClick={() => handleSaveConfig(provider.key)}
                    style={styles.saveBtn}
                  >
                    Save Key
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '32px',
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  titleIcon: {
    color: '#6366f1',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: 0,
  },
  subtitle: {
    fontSize: '15px',
    color: 'var(--text-secondary)',
    margin: 0,
    lineHeight: 1.5,
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid #ef4444',
    borderRadius: '8px',
    color: '#ef4444',
    padding: '12px 16px',
    fontSize: '14px',
    marginBottom: '24px',
  },
  successAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid #10b981',
    borderRadius: '8px',
    color: '#10b981',
    padding: '12px 16px',
    fontSize: '14px',
    marginBottom: '24px',
  },
  providersGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  card: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '16px',
    padding: '24px',
    transition: 'all 0.3s ease',
  },
  cardActive: {
    borderColor: '#6366f1',
    boxShadow: '0 0 15px rgba(99, 102, 241, 0.15)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '20px',
    marginBottom: '20px',
  },
  providerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  iconBg: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerName: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 4px 0',
  },
  modelLabel: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  switchWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statusLabelActive: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#10b981',
  },
  statusLabelInactive: {
    fontSize: '12px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  switch: {
    width: '44px',
    height: '24px',
    borderRadius: '12px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    position: 'relative',
    cursor: 'pointer',
    padding: 0,
    transition: 'all 0.2s',
  },
  switchOn: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  switchKnob: {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    position: 'absolute',
    top: '2px',
    left: '2px',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
  },
  switchKnobOn: {
    left: '22px',
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '12px 48px 12px 16px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  visibilityBtn: {
    position: 'absolute',
    right: '12px',
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  saveBtn: {
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  loadingArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-secondary)',
    gap: '12px',
    padding: '60px 0',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid rgba(99, 102, 241, 0.1)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

import React, { useState, useRef } from 'react';
import { Upload, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export const SchemaUpload = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(''); // Uploading -> Parsing -> Parsed
  const [error, setError] = useState(null);
  const [schemaName, setSchemaName] = useState('');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndUpload = async (file) => {
    setError(null);
    const nameLower = file.name.toLowerCase();
    if (!nameLower.endsWith('.sql') && !nameLower.endsWith('.dump')) {
      setError('Invalid file type. Only SQL schema (.sql) and database dump (.dump) files are allowed.');
      return;
    }

    if (!schemaName.trim()) {
      setError('Please provide a logical schema name first.');
      return;
    }

    setUploading(true);
    setStatus('Uploading DDL file...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', schemaName.trim());
    formData.append('description', description.trim());

    try {
      // Call backend create schema endpoint
      const response = await api.post('/api/v1/schemas', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setStatus('Parsing metadata...');
      // Brief timeout to simulate AST parsing pipeline
      setTimeout(() => {
        setStatus('Parsed successfully!');
        setUploading(false);
        setSchemaName('');
        setDescription('');
        if (onUploadSuccess) {
          onUploadSuccess(response.data);
        }
      }, 1000);

    } catch (err) {
      const errMsg = err.response?.data?.error?.message || 'File upload failed.';
      setError(errMsg);
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formSection}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Schema Name</label>
          <input
            type="text"
            placeholder="e.g. Sales DB"
            value={schemaName}
            onChange={(e) => setSchemaName(e.target.value)}
            disabled={uploading}
            style={styles.input}
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Description (Optional)</label>
          <textarea
            placeholder="Describe the tables and purpose of this database..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={uploading}
            style={styles.textarea}
          />
        </div>
      </div>

      <div
        style={dragActive ? { ...styles.dropZone, ...styles.dropZoneActive } : styles.dropZone}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".sql,.dump"
          onChange={handleChange}
          style={{ display: 'none' }}
          disabled={uploading}
        />

        {uploading ? (
          <div style={styles.progressArea}>
            <div style={styles.loader}></div>
            <p style={styles.statusText}>{status}</p>
          </div>
        ) : (
          <div style={styles.dropZoneContent}>
            <Upload size={32} style={styles.uploadIcon} />
            <p style={styles.dropText}>
              Drag and drop your <strong>.sql</strong> or <strong>.dump</strong> schema file here, or click to browse
            </p>
            <p style={styles.dropSubText}>Maximum file size: 10 MB</p>
          </div>
        )}
      </div>

      {error && (
        <div style={styles.errorAlert}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '32px',
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '20px',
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
  input: {
    padding: '10px 14px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  textarea: {
    padding: '10px 14px',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical',
    minHeight: '80px',
  },
  dropZone: {
    border: '2px dashed var(--border-color)',
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: 'var(--bg-primary)',
    transition: 'all 0.2s ease',
  },
  dropZoneActive: {
    borderColor: '#6366f1',
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
  },
  dropZoneContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  uploadIcon: {
    color: 'var(--text-secondary)',
    marginBottom: '12px',
  },
  dropText: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    margin: '0 0 6px 0',
  },
  dropSubText: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
    margin: 0,
  },
  progressArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  loader: {
    width: '32px',
    height: '32px',
    border: '3px solid rgba(99, 102, 241, 0.1)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '12px',
  },
  statusText: {
    fontSize: '14px',
    color: '#6366f1',
    fontWeight: 500,
    margin: 0,
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    color: '#ef4444',
    padding: '10px 14px',
    fontSize: '13px',
    marginTop: '16px',
  },
};

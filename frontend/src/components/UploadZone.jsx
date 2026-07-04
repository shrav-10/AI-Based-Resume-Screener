import React, { useState, useRef } from 'react';
import { Upload, File, FileText, Trash2, AlertCircle } from 'lucide-react';

export default function UploadZone({ onUpload, isUploading }) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const allowedExtensions = ['.pdf', '.docx', '.txt'];

  const validateFiles = (selectedFiles) => {
    setError('');
    const validFiles = [];
    
    for (let file of selectedFiles) {
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (allowedExtensions.includes(extension)) {
        // Prevent duplicate file uploads
        if (!files.some(f => f.name === file.name)) {
          validFiles.push(file);
        }
      } else {
        setError(`File "${file.name}" has an unsupported format. Please upload PDF, DOCX or TXT only.`);
      }
    }
    
    setFiles(prev => [...prev, ...validFiles]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateFiles(Array.from(e.target.files));
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const removeFile = (fileName) => {
    setFiles(prev => prev.filter(f => f.name !== fileName));
  };

  const clearAll = () => {
    setFiles([]);
    setError('');
  };

  const handleUploadSubmit = () => {
    if (files.length === 0) return;
    onUpload(files);
  };

  return (
    <div className="upload-zone-wrapper animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div 
        className={`glass-panel upload-box ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        style={{
          borderStyle: 'dashed',
          borderColor: dragActive ? 'hsl(var(--primary))' : 'hsl(var(--border-light))',
          borderWidth: '2px',
          textAlign: 'center',
          padding: '2.5rem 1.5rem',
          cursor: 'pointer',
          borderRadius: 'var(--radius-md)',
          position: 'relative',
          transition: 'all var(--transition-fast) ease',
          background: dragActive ? 'hsl(var(--primary-glow))' : 'hsl(var(--bg-glass))',
          boxShadow: dragActive ? '0 0 25px 0 hsl(var(--primary) / 0.15)' : 'none'
        }}
        onClick={onButtonClick}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          multiple 
          className="hidden-file-input" 
          style={{ display: 'none' }}
          onChange={handleChange}
          accept=".pdf,.docx,.txt"
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', pointerEvents: 'none' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'hsl(var(--primary) / 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'hsl(var(--primary))',
            marginBottom: '0.5rem',
            boxShadow: '0 0 15px 0 hsl(var(--primary-glow))'
          }}>
            <Upload size={28} />
          </div>
          <h3 className="title-sm" style={{ fontWeight: '600' }}>Drag & Drop Resumes</h3>
          <p className="text-body" style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
            Supports PDF, DOCX or TXT files. Max files: 10 in batch.
          </p>
          <button 
            type="button" 
            className="btn btn-outline-cyan" 
            style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem', pointerEvents: 'auto', marginTop: '0.5rem' }}
            onClick={(e) => {
              e.stopPropagation();
              onButtonClick();
            }}
          >
            Browse Local Files
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          background: 'hsl(var(--danger-glow))',
          border: '1px solid hsl(var(--danger) / 0.2)',
          color: 'hsl(var(--danger))',
          fontSize: '0.85rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {files.length > 0 && (
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>Selected Resumes ({files.length})</span>
            <button 
              className="btn" 
              style={{ background: 'transparent', padding: '0.2rem 0.5rem', color: 'hsl(var(--danger))', fontSize: '0.8rem' }}
              onClick={clearAll}
            >
              Clear All
            </button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {files.map((file, idx) => {
              const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
              return (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.85rem',
                  background: 'hsl(var(--bg-surface))',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid hsl(var(--border-light))',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden' }}>
                    {ext === '.pdf' ? (
                      <File size={16} style={{ color: 'hsl(var(--danger))', flexShrink: 0 }} />
                    ) : (
                      <FileText size={16} style={{ color: 'hsl(var(--primary))', flexShrink: 0 }} />
                    )}
                    <span style={{
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      fontWeight: '500'
                    }}>
                      {file.name}
                    </span>
                    <span style={{ color: 'hsl(var(--text-muted))', fontSize: '0.75rem', flexShrink: 0 }}>
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button 
                    type="button"
                    style={{ background: 'transparent', border: 'none', color: 'hsl(var(--text-muted))', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file.name);
                    }}
                    onMouseEnter={(e) => e.target.style.color = 'hsl(var(--danger))'}
                    onMouseLeave={(e) => e.target.style.color = 'hsl(var(--text-muted))'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <button 
            type="button" 
            className="btn btn-primary" 
            disabled={isUploading}
            style={{ width: '100%', marginTop: '0.5rem' }}
            onClick={handleUploadSubmit}
          >
            {isUploading ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                <span>Screening Resumes...</span>
              </>
            ) : (
              <span>Start AI Resume Screening</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

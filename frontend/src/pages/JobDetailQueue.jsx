import React, { useState, useEffect } from 'react';
import { ArrowLeft, Briefcase, FileText, CheckCircle, XCircle, AlertCircle, HelpCircle, ArrowRight, UserCheck } from 'lucide-react';
import UploadZone from '../components/UploadZone';

export default function JobDetailQueue({ token, job, onBack, onSelectCandidate }) {
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchCandidates = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${job.id}/candidates`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setCandidates(data);
      }
    } catch (err) {
      console.error("Error fetching candidates:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [job.id, token]);

  const handleResumeScreen = async (files) => {
    setIsUploading(true);
    setSuccessMsg('');
    setErrorMsg('');

    const formData = new FormData();
    for (let file of files) {
      formData.append('resumes', file);
    }

    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${job.id}/screen`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to screen uploaded resumes.');
      }

      setSuccessMsg(data.message);
      fetchCandidates();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateStatus = async (candidateId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/candidates/${candidateId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (response.ok) {
        // Update local state smoothly
        setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, status: newStatus } : c));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'hsl(var(--success))';
    if (score >= 60) return 'hsl(var(--warning))';
    return 'hsl(var(--danger))';
  };

  return (
    <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Back navigation banner */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid hsl(var(--border-light))', paddingBottom: '1rem' }}>
        <button 
          className="btn btn-secondary" 
          onClick={onBack}
          style={{ padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Console</span>
        </button>
        <div style={{ height: '24px', width: '1px', background: 'hsl(var(--border-light))' }}></div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>{job.title}</h2>
          <span className="badge badge-cyan" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', marginTop: '0.2rem' }}>
            {job.department.toUpperCase()} SCREENING QUEUE
          </span>
        </div>
      </div>

      {/* Main Grid: Job Details vs Resume Upload */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '2rem',
        alignItems: 'start'
      }}>
        {/* Left Col: Core JD Details */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
            <Briefcase size={18} style={{ color: 'hsl(var(--primary))' }} />
            Position Specifications
          </h3>
          <div style={{
            background: 'hsl(var(--bg-surface) / 0.5)',
            border: '1px solid hsl(var(--border-light))',
            borderRadius: 'var(--radius-sm)',
            padding: '1rem',
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            <p className="text-body" style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
              {job.description}
            </p>
          </div>
        </div>

        {/* Right Col: Drag-drop resume zone */}
        <div>
          <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '1rem' }}>
            <FileText size={18} style={{ color: 'hsl(var(--secondary))' }} />
            Batch Screen Candidates
          </h3>
          
          <UploadZone onUpload={handleResumeScreen} isUploading={isUploading} />

          {successMsg && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'hsl(var(--success) / 0.12)',
              border: '1px solid hsl(var(--success) / 0.2)',
              color: 'hsl(var(--success))',
              fontSize: '0.85rem'
            }}>
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'hsl(var(--danger-glow))',
              border: '1px solid hsl(var(--danger) / 0.2)',
              color: 'hsl(var(--danger))',
              fontSize: '0.85rem'
            }}>
              {errorMsg}
            </div>
          )}
        </div>
      </div>

      {/* Candidates List / Ranked Table */}
      <div>
        <h3 className="title-md" style={{ marginBottom: '1.25rem', fontWeight: '700' }}>
          Screened Applicants ({candidates.length})
        </h3>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : candidates.length === 0 ? (
          <div className="glass-panel" style={{
            textAlign: 'center',
            padding: '3rem 2rem',
            border: '1px dashed hsl(var(--border-light))'
          }}>
            <HelpCircle size={40} style={{ color: 'hsl(var(--text-muted))', marginBottom: '0.75rem' }} />
            <h4 className="title-sm" style={{ marginBottom: '0.4rem' }}>No Screened Candidates Yet</h4>
            <p className="text-body" style={{ fontSize: '0.85rem' }}>
              Drag and drop candidate resumes above to start evaluating compatibility scores instantly.
            </p>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '0', overflowX: 'auto', borderRadius: 'var(--radius-md)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid hsl(var(--border-light))', background: 'hsl(var(--bg-surface) / 0.8)' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))' }}>APPLICANT</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))', textAlign: 'center' }}>ATS SCORE</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))', textAlign: 'center' }}>STRUCTURE</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))' }}>IDENTIFIED SKILLS</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))' }}>STATUS</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'hsl(var(--text-muted))', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((cand, idx) => {
                  const matchingSkills = cand.gap_analysis?.matching_skills || [];
                  const missingSkills = cand.gap_analysis?.missing_skills || [];
                  const structureScore = cand.structure?.score || 0;
                  
                  return (
                    <tr 
                      key={cand.id} 
                      className="table-row-hover"
                      style={{
                        borderBottom: idx === candidates.length - 1 ? 'none' : '1px solid hsl(var(--border-light))',
                        transition: 'background var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'hsl(var(--bg-surface) / 0.4)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Name & Filename */}
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <div style={{ fontWeight: '700', color: 'hsl(var(--text-primary))' }}>{cand.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.15rem' }}>{cand.filename}</div>
                      </td>

                      {/* ATS Score */}
                      <td style={{ padding: '1.2rem 1.5rem', textAlign: 'center' }}>
                        <span 
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: getScoreColor(cand.ats_score) + '20',
                            border: `1.5px solid ${getScoreColor(cand.ats_score)}`,
                            color: getScoreColor(cand.ats_score),
                            fontWeight: '800',
                            fontSize: '0.95rem',
                            boxShadow: `0 0 10px ${getScoreColor(cand.ats_score)}30`
                          }}
                        >
                          {cand.ats_score}
                        </span>
                      </td>

                      {/* Structure status */}
                      <td style={{ padding: '1.2rem 1.5rem', textAlign: 'center' }}>
                        {structureScore >= 75 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'hsl(var(--success))', gap: '0.15rem' }}>
                            <CheckCircle size={18} />
                            <span style={{ fontSize: '0.7rem', fontWeight: '600' }}>Compliant</span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'hsl(var(--warning))', gap: '0.15rem' }}>
                            <AlertCircle size={18} />
                            <span style={{ fontSize: '0.7rem', fontWeight: '600' }}>Partial ({structureScore}%)</span>
                          </div>
                        )}
                      </td>

                      {/* Technical Skills match preview */}
                      <td style={{ padding: '1.2rem 1.5rem', maxWidth: '300px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {matchingSkills.slice(0, 4).map((skill, sIdx) => (
                            <span key={sIdx} className="badge badge-cyan" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
                              {skill}
                            </span>
                          ))}
                          {matchingSkills.length > 4 && (
                            <span className="badge" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', background: 'hsl(var(--border-light))' }}>
                              +{matchingSkills.length - 4} more
                            </span>
                          )}
                          {matchingSkills.length === 0 && (
                            <span style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'hsl(var(--text-muted))' }}>No skills parsed</span>
                          )}
                        </div>
                      </td>

                      {/* Recruiter Stage Selector */}
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <select
                          value={cand.status}
                          onChange={(e) => handleUpdateStatus(cand.id, e.target.value)}
                          style={{
                            padding: '0.4rem 0.65rem',
                            borderRadius: 'var(--radius-sm)',
                            background: cand.status === 'Shortlisted' ? 'hsl(var(--success) / 0.15)' :
                                        cand.status === 'Rejected' ? 'hsl(var(--danger) / 0.15)' :
                                        cand.status === 'Review' ? 'hsl(var(--warning) / 0.15)' : 'hsl(var(--bg-surface))',
                            color: cand.status === 'Shortlisted' ? 'hsl(var(--success))' :
                                   cand.status === 'Rejected' ? 'hsl(var(--danger))' :
                                   cand.status === 'Review' ? 'hsl(var(--warning))' : 'hsl(var(--text-primary))',
                            border: '1px solid ' + (
                              cand.status === 'Shortlisted' ? 'hsl(var(--success) / 0.3)' :
                              cand.status === 'Rejected' ? 'hsl(var(--danger) / 0.3)' :
                              cand.status === 'Review' ? 'hsl(var(--warning) / 0.3)' : 'hsl(var(--border-light))'
                            ),
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            outline: 'none',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Review">In Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>

                      {/* Action trigger */}
                      <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                        <button
                          className="btn btn-outline-cyan"
                          onClick={() => onSelectCandidate(cand.id)}
                          style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', gap: '0.3rem' }}
                        >
                          <span>Detailed Fit</span>
                          <ArrowRight size={14} />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

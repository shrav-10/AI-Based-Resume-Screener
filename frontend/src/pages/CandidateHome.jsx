import React, { useState } from 'react';
import { Sparkles, FileText, Send, AlertCircle, CheckCircle2, XCircle, Award, Target, HelpCircle, ArrowUpRight, HelpCircle as QuestionIcon, CornerDownRight } from 'lucide-react';
import SkillGapChart from '../components/SkillGapChart';

export default function CandidateHome() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setResumeFile(e.dataTransfer.files[0]);
    }
  };

  const handleOptimizeSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setResult(null);

    if (!resumeFile) {
      setErrorMsg('Please upload your resume file first.');
      return;
    }

    if (!jobDescription || jobDescription.trim().length < 20) {
      setErrorMsg('Please enter a realistic Job Description (at least 20 characters) to screen against.');
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('job_description', jobDescription);

    try {
      const response = await fetch('http://localhost:5000/api/public/analyze', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Screening request failed.');
      }

      setResult(data.analysis);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'hsl(var(--success))';
    if (score >= 60) return 'hsl(var(--warning))';
    return 'hsl(var(--danger))';
  };

  return (
    <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Banner */}
      <div style={{
        background: 'radial-gradient(ellipse at top right, hsl(var(--primary-glow)) 0%, transparent 60%)',
        paddingBottom: '1rem',
        borderBottom: '1px solid hsl(var(--border-light))'
      }}>
        <h1 className="title-lg" style={{ marginBottom: '0.4rem' }}>
          Candidate <span className="gradient-text">ATS Optimizer</span>
        </h1>
        <p className="text-body">
          Paste a target job description and upload your resume. Our local NLP engine will compute your compatibility, extract skill gaps, and provide actionable tips—privately with **zero database tracking**.
        </p>
      </div>

      {/* Main Form Section */}
      {!result ? (
        <form onSubmit={handleOptimizeSubmit} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem'
        }}>
          
          {/* Left Panel: Job Description Input */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
              <Send size={18} style={{ color: 'hsl(var(--primary))' }} />
              Target Job Description
            </h3>
            <p className="text-body" style={{ fontSize: '0.8rem' }}>
              Paste the entire job posting or the "Requirements" section below.
            </p>
            <textarea
              className="input-field textarea-field"
              placeholder="e.g. We are looking for a Software Engineer proficient in React, Node.js, and SQL. Experience deploying to AWS and managing Docker containers is a plus..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              style={{ minHeight: '300px' }}
              required
            />
          </div>

          {/* Right Panel: Resume Upload */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', justifyContent: 'space-between' }}>
            <div>
              <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                <FileText size={18} style={{ color: 'hsl(var(--secondary))' }} />
                Your Resume File
              </h3>
              <p className="text-body" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
                Upload your resume in PDF, DOCX or TXT format.
              </p>

              {/* Drag drop zone */}
              <div 
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                style={{
                  border: '2px dashed hsl(var(--border-light))',
                  borderRadius: 'var(--radius-md)',
                  padding: '3rem 1.5rem',
                  textAlign: 'center',
                  background: resumeFile ? 'hsl(var(--primary-glow))' : 'transparent',
                  borderColor: resumeFile ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border-light))',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
                onClick={() => document.getElementById('cand-resume-file').click()}
              >
                <input 
                  type="file" 
                  id="cand-resume-file" 
                  style={{ display: 'none' }} 
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt"
                />
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={32} style={{ color: resumeFile ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))' }} />
                  {resumeFile ? (
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{resumeFile.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>{(resumeFile.size / 1024).toFixed(1)} KB</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>Drag & drop your file here</div>
                      <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.2rem' }}>or click to browse</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              {errorMsg && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'hsl(var(--danger-glow))',
                  color: 'hsl(var(--danger))',
                  fontSize: '0.8rem',
                  marginBottom: '1rem'
                }}>
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', gap: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                    <span>Analyzing Compatibility...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Evaluate & Optimize Resume</span>
                  </>
                )}
              </button>
            </div>

          </div>

        </form>
      ) : (
        /* Results View */
        <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Action header bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button className="btn btn-secondary" onClick={() => setResult(null)}>
              ← Reset & Try Another
            </button>
            <span className="badge badge-cyan" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', fontWeight: '700' }}>
              100% PRIVATE EVALUATION
            </span>
          </div>

          {/* Core Score breakdown */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem'
          }}>
            <div className="glass-panel" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem 1.5rem',
              textAlign: 'center',
              borderLeft: `4px solid ${getScoreColor(result.ats_score)}`
            }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>ATS COMPATIBILITY SCORE</span>
              <span style={{
                fontSize: '3.5rem',
                fontWeight: '900',
                color: getScoreColor(result.ats_score),
                lineHeight: 1
              }}>
                {result.ats_score}%
              </span>
              <span className="badge" style={{
                background: getScoreColor(result.ats_score) + '15',
                color: getScoreColor(result.ats_score),
                fontSize: '0.75rem',
                padding: '0.2rem 0.6rem',
                marginTop: '0.75rem',
                fontWeight: '700'
              }}>
                {result.ats_score >= 80 ? 'HIGH MATCH RATE' : result.ats_score >= 60 ? 'PASSABLE MATCH' : 'IMPROVEMENT HIGHLY RECOMMENDED'}
              </span>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '1.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>SEMANTIC ALIGNMENT</span>
              <div style={{ fontSize: '1.75rem', fontWeight: '800' }}>{result.cosine_similarity}%</div>
              <p className="text-body" style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
                Reflects vocabulary similarity and semantic alignment computed over Term Frequency indices.
              </p>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '1.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>FORMAT COMPLIANCE</span>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: result.structure?.score >= 75 ? 'hsl(var(--success))' : 'hsl(var(--warning))' }}>
                {result.structure?.score}% Check
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginTop: '0.85rem' }}>
                {Object.entries(result.structure?.sections || {}).map(([section, present]) => (
                  <div key={section} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem' }}>
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: present ? 'hsl(var(--success) / 0.15)' : 'hsl(var(--danger) / 0.15)',
                      color: present ? 'hsl(var(--success))' : 'hsl(var(--danger))'
                    }}>
                      <CheckCircle2 size={10} />
                    </span>
                    <span style={{ textTransform: 'capitalize', color: present ? 'hsl(var(--text-primary))' : 'hsl(var(--text-muted))' }}>
                      {section}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skill gaps visual map */}
          <div className="glass-panel">
            <h3 className="title-sm" style={{ marginBottom: '1.25rem', fontWeight: '800' }}>Custom Stacks Matching Map</h3>
            <SkillGapChart gapAnalysis={result.gap_analysis} />
          </div>

          {/* Actions & Practice Questions */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2rem',
            alignItems: 'start'
          }}>
            
            {/* Recommendations */}
            <div className="glass-panel">
              <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1.25rem' }}>
                <Sparkles size={18} style={{ color: 'hsl(var(--secondary))' }} />
                Optimize Your Resume
              </h3>
              <p className="text-body" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
                Review these optimization recommendations to raise your ATS score significantly:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {result.recommendations?.map((rec, idx) => (
                  <div key={idx} style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'hsl(var(--bg-surface))',
                    border: '1px solid hsl(var(--border-light))',
                    display: 'flex',
                    alignItems: 'start',
                    gap: '0.75rem'
                  }}>
                    <div style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      background: 'hsl(var(--secondary) / 0.12)',
                      color: 'hsl(var(--secondary))',
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      marginTop: '0.1rem'
                    }}>
                      {rec.skill}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p className="text-body" style={{ fontSize: '0.8rem', color: 'hsl(var(--text-primary))', lineHeight: 1.4 }}>
                        {rec.suggestion}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'hsl(var(--success))', fontSize: '0.75rem', fontWeight: '600', marginTop: '0.35rem' }}>
                        <ArrowUpRight size={12} />
                        <span>Estimated Impact: {rec.impact}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Prep questions */}
            <div className="glass-panel">
              <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1.25rem' }}>
                <QuestionIcon size={18} style={{ color: 'hsl(var(--primary))' }} />
                Custom Practice Interview Questions
              </h3>
              <p className="text-body" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
                Prepare for technical screens with these custom questions based on your profile's alignment:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {result.interview_questions?.map((q, idx) => (
                  <div key={idx} style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'hsl(var(--bg-surface))',
                    border: '1px solid hsl(var(--border-light))',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', textTransform: 'uppercase' }}>
                        {q.type}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: '600', textTransform: 'uppercase' }}>
                        Stack: {q.skill}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <CornerDownRight size={14} style={{ color: 'hsl(var(--primary))', flexShrink: 0, marginTop: '0.2rem' }} />
                      <p style={{ fontSize: '0.825rem', color: 'hsl(var(--text-primary))', lineHeight: 1.5, fontWeight: '500' }}>
                        {q.question}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, HelpCircle, FileText, Sparkles, Check, HelpCircle as QuestionIcon, CornerDownRight, ArrowUpRight } from 'lucide-react';
import SkillGapChart from '../components/SkillGapChart';

export default function AnalysisDetail({ token, candidateId, onBack }) {
  const [candidate, setCandidate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResumeVisible, setIsResumeVisible] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`http://localhost:5000/api/candidates/${candidateId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setCandidate(data);
        }
      } catch (err) {
        console.error("Error fetching candidate details:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [candidateId, token]);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '10rem' }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
        <p className="text-body">Candidate profile could not be loaded.</p>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginTop: '1rem' }}>Go Back</button>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'hsl(var(--success))';
    if (score >= 60) return 'hsl(var(--warning))';
    return 'hsl(var(--danger))';
  };

  return (
    <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid hsl(var(--border-light))', paddingBottom: '1rem' }}>
        <button 
          className="btn btn-secondary" 
          onClick={onBack}
          style={{ padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Queue</span>
        </button>
        <div style={{ height: '24px', width: '1px', background: 'hsl(var(--border-light))' }}></div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>{candidate.name}</h2>
          <p className="text-body" style={{ fontSize: '0.75rem', marginTop: '0.15rem' }}>
            ATS Evaluation Report for Candidate File: <span style={{ color: 'hsl(var(--primary))', fontWeight: '600' }}>{candidate.filename}</span>
          </p>
        </div>
      </div>

      {/* Score overview cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        
        {/* Composite ATS Score Card */}
        <div className="glass-panel" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.5rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderLeft: `4px solid ${getScoreColor(candidate.ats_score)}`
        }}>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>COMPOSITE ATS SCORE</span>
          <span style={{
            fontSize: '3.5rem',
            fontWeight: '900',
            color: getScoreColor(candidate.ats_score),
            lineHeight: 1,
            textShadow: `0 0 20px ${getScoreColor(candidate.ats_score)}30`
          }}>
            {candidate.ats_score}<span style={{ fontSize: '1.5rem', fontWeight: '700' }}>%</span>
          </span>
          <span className="badge" style={{
            background: getScoreColor(candidate.ats_score) + '15',
            color: getScoreColor(candidate.ats_score),
            fontSize: '0.75rem',
            padding: '0.2rem 0.6rem',
            marginTop: '0.75rem',
            fontWeight: '700'
          }}>
            {candidate.ats_score >= 80 ? 'EXCELLENT FIT' : candidate.ats_score >= 60 ? 'STRONG MATCH' : 'DEVELOPMENT REQUIRED'}
          </span>
        </div>

        {/* Semantic Cosine Match Rate */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>SEMANTIC TEXT ALIGNMENT</span>
          <div style={{ fontSize: '1.75rem', fontWeight: '800', display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
            <span>{candidate.cosine_similarity}%</span>
          </div>
          <p className="text-body" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
            Measures cosine similarity over document TF-IDF vectors, evaluating vocabulary matching and semantic context.
          </p>
        </div>

        {/* Structure Compliance Check */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600', marginBottom: '0.5rem' }}>RESUME FORMAT QUALITY</span>
          <div style={{ fontSize: '1.75rem', fontWeight: '800', color: candidate.structure?.score >= 75 ? 'hsl(var(--success))' : 'hsl(var(--warning))' }}>
            {candidate.structure?.score}% Compliance
          </div>
          
          {/* Section presence list */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginTop: '0.85rem' }}>
            {Object.entries(candidate.structure?.sections || {}).map(([section, present]) => (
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
                  <Check size={10} style={{ strokeWidth: 4 }} />
                </span>
                <span style={{ textTransform: 'capitalize', color: present ? 'hsl(var(--text-primary))' : 'hsl(var(--text-muted))' }}>
                  {section}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Skill Gap Analysis chart */}
      <div className="glass-panel" style={{ padding: '2rem 1.5rem' }}>
        <h3 className="title-sm" style={{ marginBottom: '1.25rem', fontWeight: '800' }}>Comprehensive Tech Stack Map</h3>
        <SkillGapChart gapAnalysis={candidate.gap_analysis} />
      </div>

      {/* Recommendations vs Custom Questions */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2rem',
        alignItems: 'start'
      }}>
        
        {/* growth recommendations */}
        <div className="glass-panel">
          <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1.25rem' }}>
            <Sparkles size={18} style={{ color: 'hsl(var(--secondary))' }} />
            AI Optimization Recommendations
          </h3>
          <p className="text-body" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
            Action items suggested by Screenify NLP to bridge key skill gaps identified against requirements:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {candidate.recommendations?.map((rec, idx) => (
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
                  marginTop: '0.1rem',
                  textTransform: 'uppercase'
                }}>
                  {rec.skill}
                </div>
                <div style={{ flex: 1 }}>
                  <p className="text-body" style={{ fontSize: '0.8rem', color: 'hsl(var(--text-primary))', lineHeight: 1.4 }}>
                    {rec.suggestion}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'hsl(var(--success))', fontSize: '0.75rem', fontWeight: '600', marginTop: '0.35rem' }}>
                    <ArrowUpRight size={12} />
                    <span>Est. Impact: {rec.impact}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Structured Custom Interview Questions */}
        <div className="glass-panel">
          <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', marginBottom: '1.25rem' }}>
            <QuestionIcon size={18} style={{ color: 'hsl(var(--primary))' }} />
            Customized Technical Interview Prep
          </h3>
          <p className="text-body" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
            Dynamic, tailored interview questions automatically generated to evaluate matched competencies and verify adaptabilities:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {candidate.interview_questions?.map((q, idx) => (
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
                    {q.type} verification
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: '600', textTransform: 'uppercase' }}>
                    Focus: {q.skill}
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

      {/* Raw Resume Text Viewer */}
      <div className="glass-panel">
        <div 
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => setIsResumeVisible(!isResumeVisible)}
        >
          <h3 className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800' }}>
            <FileText size={18} style={{ color: 'hsl(var(--text-muted))' }} />
            Parsed Resume Raw Text Content
          </h3>
          <span style={{
            fontSize: '0.8rem',
            color: 'hsl(var(--primary))',
            fontWeight: '600',
            borderBottom: '1px dashed hsl(var(--primary))'
          }}>
            {isResumeVisible ? 'Hide Text' : 'Expand Full Text'}
          </span>
        </div>

        {isResumeVisible && (
          <div className="animated-fade-in" style={{
            marginTop: '1.25rem',
            background: 'hsl(var(--bg-deep))',
            border: '1px solid hsl(var(--border-light))',
            borderRadius: 'var(--radius-sm)',
            padding: '1.25rem',
            maxHeight: '400px',
            overflowY: 'auto',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            color: 'hsl(var(--text-secondary))',
            whiteSpace: 'pre-wrap',
            lineHeight: 1.6
          }}>
            {candidate.resume_text}
          </div>
        )}
      </div>

    </div>
  );
}

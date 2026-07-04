import React from 'react';
import { CheckCircle2, XCircle, Award, Target, HelpCircle } from 'lucide-react';

export default function SkillGapChart({ gapAnalysis }) {
  if (!gapAnalysis) return null;

  const {
    jd_skills = [],
    resume_skills = [],
    matching_skills = [],
    missing_skills = [],
    candidate_only_skills = [],
    skill_match_rate = 0
  } = gapAnalysis;

  // Percentage Calculations
  const matchPercentage = Math.round(skill_match_rate * 100);
  
  // Circular gauge parameters
  const radius = 50;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (skill_match_rate * circumference);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Visual Top Summary Card */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: '1.5rem',
        alignItems: 'center',
        padding: '1.5rem',
        background: 'linear-gradient(135deg, hsl(var(--bg-surface)) 0%, hsl(var(--bg-deep)) 100%)',
        border: '1px solid hsl(var(--border-light))',
        borderRadius: 'var(--radius-md)'
      }}>
        <div>
          <h4 className="title-sm" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} style={{ color: 'hsl(var(--primary))' }} />
            Skill Match Index
          </h4>
          <p className="text-body" style={{ fontSize: '0.85rem' }}>
            This index represents the percentage of required technology stacks and business skills identified in the resume relative to the core requirements.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'hsl(var(--success))' }}>
                {matching_skills.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Matched Skills</div>
            </div>
            <div style={{ width: '1px', background: 'hsl(var(--border-light))' }}></div>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'hsl(var(--danger))' }}>
                {missing_skills.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Missing Skills</div>
            </div>
            {candidate_only_skills.length > 0 && (
              <>
                <div style={{ width: '1px', background: 'hsl(var(--border-light))' }}></div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'hsl(var(--primary))' }}>
                    {candidate_only_skills.length}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Bonus Skills</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
          <div className="score-circle">
            <svg height={radius * 2} width={radius * 2}>
              <circle
                className="bg-circle"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                className="progress-circle"
                stroke={`url(#matchGlow)`}
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <defs>
                <linearGradient id="matchGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--secondary))" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'hsl(var(--text-primary))' }}>
                {matchPercentage}%
              </span>
            </div>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: '600' }}>COMPATIBILITY</span>
        </div>
      </div>

      {/* Grid of details */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem'
      }}>
        
        {/* MATCHING SKILLS COLUMN */}
        <div className="glass-panel" style={{
          borderTop: '3px solid hsl(var(--success))',
          padding: '1.25rem'
        }}>
          <h5 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '1rem', color: 'hsl(var(--success))' }}>
            <CheckCircle2 size={18} />
            Matching Skills ({matching_skills.length})
          </h5>
          {matching_skills.length === 0 ? (
            <p className="text-body" style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>No direct technical skill matches found.</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {matching_skills.map((skill, idx) => (
                <span key={idx} className="badge badge-success" style={{
                  border: '1px solid hsl(var(--success) / 0.2)',
                  fontSize: '0.8rem',
                  padding: '0.4rem 0.8rem'
                }}>
                  {skill.toUpperCase()}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* MISSING SKILLS GAP COLUMN */}
        <div className="glass-panel" style={{
          borderTop: '3px solid hsl(var(--danger))',
          padding: '1.25rem'
        }}>
          <h5 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '1rem', color: 'hsl(var(--danger))' }}>
            <XCircle size={18} />
            Identified Skill Gaps ({missing_skills.length})
          </h5>
          {missing_skills.length === 0 ? (
            <p className="text-body" style={{ fontStyle: 'italic', fontSize: '0.85rem', color: 'hsl(var(--success))' }}>
              Perfect alignment! No skills missing.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {missing_skills.map((skill, idx) => (
                <span key={idx} className="badge badge-danger" style={{
                  border: '1px solid hsl(var(--danger) / 0.2)',
                  fontSize: '0.8rem',
                  padding: '0.4rem 0.8rem'
                }}>
                  {skill.toUpperCase()}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* BONUS SKILLS SECTION */}
      {candidate_only_skills.length > 0 && (
        <div className="glass-panel" style={{
          borderLeft: '4px solid hsl(var(--primary))',
          padding: '1.25rem'
        }}>
          <h5 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '0.75rem', color: 'hsl(var(--primary))' }}>
            <Target size={18} />
            Additional Bonus Expertise ({candidate_only_skills.length})
          </h5>
          <p className="text-body" style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
            The candidate possesses these valuable skills which were not explicitly requested in the job description, showing exceptional auxiliary scope.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {candidate_only_skills.map((skill, idx) => (
              <span key={idx} className="badge badge-cyan" style={{
                fontSize: '0.8rem',
                padding: '0.35rem 0.75rem'
              }}>
                {skill.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

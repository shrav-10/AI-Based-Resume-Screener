import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import Dashboard from './pages/Dashboard';
import JobDetailQueue from './pages/JobDetailQueue';
import AnalysisDetail from './pages/AnalysisDetail';
import CandidateHome from './pages/CandidateHome';
import { Sparkles, Briefcase, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  
  // Navigation & Views
  const [currentView, setView] = useState('dashboard'); // dashboard, job_queue, candidate_detail, sandbox
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  // Check login states on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuthSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setSelectedJob(null);
    setSelectedCandidateId(null);
    setView('dashboard');
  };

  return (
    <div className="app-container">
      {/* Background Orbs */}
      <div className="cosmic-orb-1"></div>
      <div className="cosmic-orb-2"></div>

      {/* Navigation Header */}
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onOpenAuth={() => setIsAuthOpen(true)}
        currentView={currentView}
        setView={setView}
      />

      {/* Main Body Section */}
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2.5rem 1.5rem',
        position: 'relative',
        zIndex: 10
      }}>
        {currentView === 'sandbox' && <CandidateHome />}
        
        {currentView === 'dashboard' && (
          user ? (
            <Dashboard 
              token={token} 
              onSelectJob={(job) => {
                setSelectedJob(job);
                setView('job_queue');
              }}
              setView={setView}
            />
          ) : (
            /* Recruiter Welcome Portal if not logged in */
            <div className="animated-fade-in" style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1fr',
              gap: '3rem',
              alignItems: 'center',
              padding: '3rem 0'
            }}>
              <div>
                <span className="badge badge-purple" style={{ marginBottom: '1rem', fontWeight: '700', gap: '0.4rem' }}>
                  <Sparkles size={12} />
                  NEXT-GEN SCREENING ENGINE
                </span>
                
                <h1 className="title-lg" style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>
                  Accelerate Technical <br />
                  Screening with <span className="gradient-text">Local AI</span>
                </h1>
                
                <p className="text-body" style={{ fontSize: '1.1rem', maxWidth: '540px', marginBottom: '2.25rem' }}>
                  Screenify AI evaluates candidate resumes against complex position metrics, extracts technical skill gaps, and drafts customized interview questionnaires in seconds.
                </p>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setIsAuthOpen(true)}
                    style={{ gap: '0.4rem', padding: '1rem 2rem' }}
                  >
                    <span>Recruiter Portal</span>
                    <ChevronRight size={16} />
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setView('sandbox')}
                    style={{ padding: '1rem 2rem' }}
                  >
                    Try Candidate Sandbox
                  </button>
                </div>
              </div>

              {/* Right Hero Card Visuals */}
              <div className="glass-panel neon-glow-cyan" style={{
                padding: '2rem',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                background: 'hsl(var(--bg-glass))',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'hsl(var(--text-muted))' }}>SCREENING SIMULATION</span>
                  <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>COMPLETED</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'hsl(var(--success) / 0.15)',
                    border: '1.5px solid hsl(var(--success))',
                    color: 'hsl(var(--success))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    fontSize: '1.25rem',
                    boxShadow: '0 0 15px hsl(var(--success-glow))'
                  }}>
                    92%
                  </div>
                  <div>
                    <h4 style={{ fontWeight: '700', fontSize: '1rem' }}>Alex Rivera</h4>
                    <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Senior React Developer - alex_rivera.pdf</p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid hsl(var(--border-light))', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                    <CheckCircle2 size={14} style={{ color: 'hsl(var(--success))' }} />
                    <span>Matched Skills: React, Node.js, TypeScript, Docker</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                    <CheckCircle2 size={14} style={{ color: 'hsl(var(--success))' }} />
                    <span>Structure Check: 100% Compliant Format</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                    <CheckCircle2 size={14} style={{ color: 'hsl(var(--primary))' }} />
                    <span>Skill Gaps: AWS (Recommendation Added)</span>
                  </div>
                </div>
              </div>
            </div>
          )
        )}

        {currentView === 'job_queue' && selectedJob && (
          <JobDetailQueue 
            token={token} 
            job={selectedJob} 
            onBack={() => setView('dashboard')}
            onSelectCandidate={(candidateId) => {
              setSelectedCandidateId(candidateId);
              setView('candidate_detail');
            }}
          />
        )}

        {currentView === 'candidate_detail' && selectedCandidateId && (
          <AnalysisDetail 
            token={token} 
            candidateId={selectedCandidateId} 
            onBack={() => setView('job_queue')}
          />
        )}
      </main>

      {/* Footer bar */}
      <footer style={{
        textAlign: 'center',
        padding: '2rem 1.5rem',
        borderTop: '1px solid hsl(var(--border-light))',
        fontSize: '0.8rem',
        color: 'hsl(var(--text-muted))',
        background: 'hsl(var(--bg-deep))',
        zIndex: 10
      }}>
        <p>© 2026 Screenify AI. Powered by local NLP vectorizer and dual database pipelines.</p>
      </footer>

      {/* Auth Panel Modal */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

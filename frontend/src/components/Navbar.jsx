import React from 'react';
import { Cpu, LogOut, User, Sparkles, LogIn } from 'lucide-react';

export default function Navbar({ user, onLogout, onOpenAuth, currentView, setView }) {
  return (
    <nav className="glass-panel" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.85rem 2rem',
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      borderTop: 'none',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'hsl(var(--bg-glass))',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Brand Logo */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}
        onClick={() => setView('dashboard')}
      >
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'hsl(var(--bg-deep))',
          boxShadow: '0 0 15px 0 hsl(var(--primary-glow))'
        }}>
          <Cpu size={20} />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
          Screenify<span className="gradient-text">AI</span>
        </span>
      </div>

      {/* Nav Actions / User Context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        
        {/* Public Sandbox tab */}
        <button
          className="btn"
          onClick={() => setView('sandbox')}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: currentView === 'sandbox' ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.8rem',
            borderRadius: 'var(--radius-sm)',
            transition: 'color var(--transition-fast)'
          }}
          onMouseEnter={(e) => { if (currentView !== 'sandbox') e.target.style.color = 'hsl(var(--primary))'; }}
          onMouseLeave={(e) => { if (currentView !== 'sandbox') e.target.style.color = 'hsl(var(--text-secondary))'; }}
        >
          <Sparkles size={16} />
          Candidate Sandbox
        </button>

        {user ? (
          <>
            {/* Logged in view selector */}
            {user.role === 'recruiter' && (
              <button
                className="btn"
                onClick={() => setView('dashboard')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: currentView === 'dashboard' ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
                  cursor: 'pointer',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'color var(--transition-fast)'
                }}
              >
                Recruiter Portal
              </button>
            )}

            <div style={{ height: '20px', width: '1px', background: 'hsl(var(--border-light))' }}></div>

            {/* Profile Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'hsl(var(--border-light))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'hsl(var(--text-secondary))',
                border: '1px solid hsl(var(--border-glass))'
              }}>
                <User size={16} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>@{user.username}</span>
                <span 
                  className={`badge ${user.role === 'recruiter' ? 'badge-cyan' : 'badge-purple'}`}
                  style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem', marginTop: '0.15rem' }}
                >
                  {user.role === 'recruiter' ? 'RECRUITER' : 'CANDIDATE'}
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <button 
              className="btn btn-secondary"
              onClick={onLogout}
              style={{
                padding: '0.5rem 0.85rem',
                fontSize: '0.8rem',
                gap: '0.35rem',
                border: '1px solid hsl(var(--danger) / 0.15)',
                color: 'hsl(var(--danger))'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'hsl(var(--danger-glow))';
                e.target.style.borderColor = 'hsl(var(--danger) / 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'hsl(var(--border-light))';
                e.target.style.borderColor = 'hsl(var(--border-glass))';
              }}
            >
              <LogOut size={14} />
              <span>Log Out</span>
            </button>
          </>
        ) : (
          <button 
            className="btn btn-primary"
            onClick={onOpenAuth}
            style={{ padding: '0.55rem 1.25rem', fontSize: '0.85rem', gap: '0.4rem' }}
          >
            <LogIn size={14} />
            <span>Recruiter Portal</span>
          </button>
        )}

      </div>
    </nav>
  );
}

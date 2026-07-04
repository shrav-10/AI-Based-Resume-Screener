import React, { useState, useEffect } from 'react';
import { Plus, Briefcase, Users, BarChart3, Clock, ArrowRight, X, AlertCircle } from 'lucide-react';

export default function Dashboard({ token, onSelectJob, setView }) {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Job Creation Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/jobs', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setJobs(data);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [token]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!title || !description) {
      setError('Please provide a job title and description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('http://localhost:5000/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, department, description })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create job opening.');
      }
      
      // Reset & Refresh
      setTitle('');
      setDescription('');
      setIsDrawerOpen(false);
      fetchJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animated-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', zIndex: 1 }}>
      
      {/* Top Banner section */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'radial-gradient(ellipse at top right, hsl(var(--primary-glow)) 0%, transparent 60%)',
        paddingBottom: '1rem',
        borderBottom: '1px solid hsl(var(--border-light))'
      }}>
        <div>
          <h1 className="title-lg" style={{ marginBottom: '0.4rem' }}>
            Recruiter <span className="gradient-text">Console</span>
          </h1>
          <p className="text-body">
            Upload job requirements, parse candidate resumes, and evaluate compatibility using custom local AI modules.
          </p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsDrawerOpen(true)}
          style={{ gap: '0.4rem' }}
        >
          <Plus size={18} />
          <span>New Job Posting</span>
        </button>
      </div>

      {/* Grid of Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'hsl(var(--primary) / 0.1)',
            color: 'hsl(var(--primary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800' }}>{jobs.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600' }}>ACTIVE OPENINGS</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'hsl(var(--secondary) / 0.1)',
            color: 'hsl(var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Users size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {jobs.reduce((acc, job) => acc + (job.candidate_count || 0), 0) || 'N/A'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600' }}>TOTAL APPLICANTS</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'hsl(var(--accent) / 0.1)',
            color: 'hsl(var(--accent))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <BarChart3 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800' }}>84%</div>
            <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', fontWeight: '600' }}>AVG ATS MATCH</div>
          </div>
        </div>
      </div>

      {/* Main Jobs Section */}
      <div>
        <h2 className="title-md" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Active Positions
        </h2>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner spinner-lg" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="glass-panel" style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            border: '2px dashed hsl(var(--border-light))'
          }}>
            <Briefcase size={48} style={{ color: 'hsl(var(--text-muted))', marginBottom: '1rem' }} />
            <h3 className="title-sm" style={{ marginBottom: '0.5rem' }}>No Active Positions</h3>
            <p className="text-body" style={{ maxWidth: '400px', margin: '0 auto 1.5rem' }}>
              Create your first job opening to start importing resumes and running skill analyses.
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => setIsDrawerOpen(true)}
            >
              Post a Position
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {jobs.map((job) => (
              <div 
                key={job.id} 
                className="glass-panel glass-panel-interactive animated-fade-in"
                onClick={() => onSelectJob(job)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '200px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>
                      {job.department.toUpperCase()}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'hsl(var(--text-muted))', fontSize: '0.75rem' }}>
                      <Clock size={12} />
                      <span>{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <h3 className="title-sm" style={{ marginBottom: '0.5rem', fontWeight: '700' }}>{job.title}</h3>
                  <p className="text-body" style={{
                    fontSize: '0.85rem',
                    color: 'hsl(var(--text-muted))',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    marginBottom: '1rem'
                  }}>
                    {job.description}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid hsl(var(--border-light))',
                  paddingTop: '0.85rem',
                  marginTop: '1rem'
                }}>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'hsl(var(--text-primary))', fontWeight: '700' }}>Screened: </span>
                      <span className="gradient-text" style={{ fontWeight: '800' }}>Resume Scan</span>
                    </div>
                  </div>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    color: 'hsl(var(--primary))',
                    fontSize: '0.85rem',
                    fontWeight: '600'
                  }}>
                    View Queue
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Creation Slide Drawer Modal Overlay */}
      {isDrawerOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '100%',
          height: '100%',
          zIndex: 500,
          background: 'rgba(5, 5, 8, 0.65)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'flex-end'
        }}
        onClick={() => setIsDrawerOpen(false)}
        >
          <div 
            className="glass-panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              height: '100%',
              borderRadius: '0',
              borderLeft: '1px solid hsl(var(--border-glass))',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '2.5rem 2rem',
              background: 'hsl(var(--bg-surface))',
              boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.5)',
              overflowY: 'auto'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3 className="title-md" style={{ fontWeight: '800' }}>Create Job Requirement</h3>
                <button 
                  onClick={() => setIsDrawerOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: 'hsl(var(--text-muted))', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {error && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'hsl(var(--danger-glow))',
                  color: 'hsl(var(--danger))',
                  fontSize: '0.85rem',
                  marginBottom: '1.5rem'
                }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleCreateJob} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'hsl(var(--text-secondary))' }}>Job Position Title</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. Senior Full Stack Engineer"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'hsl(var(--text-secondary))' }}>Department</label>
                  <select 
                    className="input-field"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    style={{ appearance: 'none' }}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Product Management">Product Management</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Design & UX">Design & UX</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'hsl(var(--text-secondary))' }}>Core Job Description & Required Skills</label>
                  <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '-0.2rem', marginBottom: '0.2rem' }}>
                    Describe the day-to-day work, core technologies (e.g. React, Python, Docker) and methodologies. The AI scanner relies on this text for extraction!
                  </p>
                  <textarea 
                    className="input-field textarea-field" 
                    placeholder="We are looking for a developer who is proficient in Python and React. Experience with Docker, SQL databases, and JWT authorization is critical. Passion for clean system designs..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ minHeight: '240px' }}
                    required
                  />
                </div>
              </form>
            </div>

            <div style={{
              display: 'flex',
              gap: '1rem',
              borderTop: '1px solid hsl(var(--border-light))',
              paddingTop: '1.5rem',
              marginTop: '2rem'
            }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                onClick={() => setIsDrawerOpen(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                disabled={isSubmitting}
                onClick={handleCreateJob}
              >
                {isSubmitting ? (
                  <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                ) : (
                  <span>Publish Requirement</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

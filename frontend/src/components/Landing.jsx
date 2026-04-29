import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Users, Shield } from 'lucide-react';

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="auth-container" style={{flexDirection: 'column', gap: '2rem'}}>
      <div style={{textAlign: 'center', marginBottom: '2rem'}}>
        <h1 style={{fontSize: '3rem', marginBottom: '0.5rem'}}>Impactus Attendance</h1>
        <p style={{color: 'var(--text-muted)', fontSize: '1.25rem'}}>Select your portal to continue</p>
      </div>
      
      <div style={{display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: '800px'}}>
        
        <div 
          className="card portal-card" 
          onClick={() => navigate('/login?role=student')}
        >
          <div className="portal-icon" style={{backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6'}}>
            <User size={48} />
          </div>
          <h2>Student Portal</h2>
          <p>View your attendance records and predict your future attendance percentages.</p>
        </div>

        <div 
          className="card portal-card" 
          onClick={() => navigate('/login?role=faculty')}
        >
          <div className="portal-icon" style={{backgroundColor: 'rgba(167, 139, 250, 0.1)', color: '#a78bfa'}}>
            <Users size={48} />
          </div>
          <h2>Faculty Portal</h2>
          <p>Manage classes, mark attendance securely, and export official CSV reports.</p>
        </div>

        <div 
          className="card portal-card" 
          onClick={() => navigate('/login?role=admin')}
        >
          <div className="portal-icon" style={{backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444'}}>
            <Shield size={48} />
          </div>
          <h2>Admin Portal</h2>
          <p>Schedule classes, allot classrooms, and manage the university timetable.</p>
        </div>

      </div>
    </div>
  );
}

export default Landing;

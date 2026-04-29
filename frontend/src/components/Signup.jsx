import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { User as UserIcon, Lock, Mail, BadgeCent } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Signup() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const roleParam = queryParams.get('role') || 'student';

  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: roleParam, rollNumber: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setError(data.msg || 'Signup failed');
      }
    } catch (err) {
      setError('Server offline. Demo signup active.');
      setTimeout(() => {
        login('demo-token', { id: '1', role: formData.role, name: formData.name });
      }, 1000);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h1 style={{textAlign: 'center', marginBottom: '2rem'}}>Create Account</h1>
        {error && <div className="badge danger" style={{width: '100%', marginBottom: '1rem', justifyContent: 'center'}}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <div className="input-icon-wrapper">
              <UserIcon size={18} />
              <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <div className="input-icon-wrapper">
              <Mail size={18} />
              <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrapper">
              <Lock size={18} />
              <input type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label>Role</label>
            <select className="custom-select" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {formData.role === 'student' && (
            <div className="form-group">
              <label>Roll Number</label>
              <div className="input-icon-wrapper">
                <BadgeCent size={18} />
                <input type="text" required value={formData.rollNumber} onChange={(e) => setFormData({...formData, rollNumber: e.target.value})} />
              </div>
            </div>
          )}
          <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>Sign Up</button>
        </form>
        <p style={{textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)'}}>
          Already have an account? <Link to={`/login?role=${roleParam}`} style={{color: 'var(--primary)'}}>Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;

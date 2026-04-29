import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Login() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const roleParam = queryParams.get('role') || 'student';

  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setError(data.msg || 'Login failed');
      }
    } catch (err) {
      setError('Server offline. Demo login active.');
      setTimeout(() => {
        login('demo-token', { id: '1', role: email.includes('admin') ? 'admin' : (email.includes('faculty') ? 'faculty' : 'student'), name: 'Demo User' });
      }, 1000);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h1 style={{textAlign: 'center', marginBottom: '2rem'}}>Welcome Back</h1>
        {error && <div className="badge danger" style={{width: '100%', marginBottom: '1rem', justifyContent: 'center'}}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <div className="input-icon-wrapper">
              <Mail size={18} />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrapper">
              <Lock size={18} />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>Login</button>
        </form>
        <p style={{textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)'}}>
          Don't have an account? <Link to={`/signup?role=${roleParam}`} style={{color: 'var(--primary)'}}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

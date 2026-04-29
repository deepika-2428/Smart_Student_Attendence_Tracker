import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, CalendarCheck, LogOut } from 'lucide-react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import MarkAttendance from './components/MarkAttendance';
import Login from './components/Login';
import Signup from './components/Signup';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token } = useContext(AuthContext);
  
  if (!token) return <Navigate to="/login" />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

function MainLayout() {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <LayoutDashboard size={24} />
          <span>Impactus</span>
        </div>
        
        <nav style={{ flex: 1 }}>
          <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          
          {user && user.role !== 'student' && (
            <NavLink to="/mark" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <CalendarCheck size={20} />
              Mark Attendance
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Logged in as <strong>{user?.name}</strong> ({user?.role})
          </div>
          <button className="btn btn-outline" style={{width: '100%'}} onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={user?.role === 'admin' ? <AdminDashboard /> : <Dashboard />} />
          <Route path="/mark" element={<ProtectedRoute allowedRoles={['admin', 'faculty']}><MarkAttendance /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

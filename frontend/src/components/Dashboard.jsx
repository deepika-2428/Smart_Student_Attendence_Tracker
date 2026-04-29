import React, { useState, useEffect, useContext } from 'react';
import { AlertTriangle, CheckCircle, Users, Bell, Download, Calendar, Clock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Dashboard() {
  const { user, token } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [subject, setSubject] = useState('General');
  const [loading, setLoading] = useState(true);
  const [todaysClasses, setTodaysClasses] = useState([]);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  useEffect(() => {
    fetchData();
    if (user?.role === 'student') {
      fetchSchedule();
    }
  }, [subject]);

  const fetchSchedule = async () => {
    try {
      const response = await fetch(`${API_URL}/schedule/${today}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTodaysClasses(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/students?subject=${subject}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch data');
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      console.error(err);
      setStudents([
        { _id: '1', name: user?.role === 'student' ? user.name : 'Alex Johnson', rollNumber: 'CS101', percentage: 70, totalClasses: 20, presentClasses: 14, missedClasses: 6 },
        { _id: '2', name: 'Sarah Williams', rollNumber: 'CS102', percentage: 95, totalClasses: 20, presentClasses: 19, missedClasses: 1 },
      ].filter(s => user?.role === 'student' ? s._id === '1' : true));
    } finally {
      setLoading(false);
    }
  };

  const isStudent = user?.role === 'student';
  const displayStudents = students;
  const totalStudents = displayStudents.length;
  const lowAttendanceStudents = displayStudents.filter(s => s.percentage < 75);
  const avgAttendance = totalStudents 
    ? Math.round(displayStudents.reduce((acc, curr) => acc + curr.percentage, 0) / totalStudents) 
    : 0;

  const handleExportCSV = () => {
    const headers = ['Roll Number', 'Name', 'Subject', 'Attended', 'Missed', 'Total', 'Percentage'];
    const csvContent = [
      headers.join(','),
      ...displayStudents.map(s => [
        s.rollNumber || 'N/A', 
        s.name, 
        subject, 
        s.presentClasses, 
        s.missedClasses, 
        s.totalClasses, 
        `${s.percentage}%`
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${subject}_attendance_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamic schedule fetched from backend API

  return (
    <div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem'}}>
        <h1>{isStudent ? 'My Attendance Dashboard' : 'Class Dashboard'}</h1>
        
        <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
          <div className="form-group" style={{margin: 0, minWidth: '200px'}}>
            <select className="custom-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="General">General</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Computer Science">Computer Science</option>
            </select>
          </div>
          {!isStudent && (
            <button className="btn btn-outline" onClick={handleExportCSV} style={{height: '46px'}}>
              <Download size={18} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {lowAttendanceStudents.length > 0 && (
        <div className="notifications-container">
          <div className="notifications-panel">
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--danger)', fontWeight: 'bold'}}>
              <Bell size={20} /> Alerts
            </div>
            {lowAttendanceStudents.map(student => (
              <div key={student._id} className="notification-item">
                <AlertTriangle color="var(--danger)" size={20} />
                <div>
                  <strong>{isStudent ? 'Warning!' : student.name}</strong> 
                  <p style={{color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem'}}>
                    {isStudent 
                      ? `Your attendance in ${subject} has dropped to ${student.percentage}%. Please contact your professor.` 
                      : `Attendance for ${student.name} (${student.rollNumber}) in ${subject} is below 75%.`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="stats-grid">
        {!isStudent && (
          <div className="stat-card">
            <span className="stat-label">Total Students</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Users color="var(--primary)" size={28} />
              <span className="stat-value">{totalStudents}</span>
            </div>
          </div>
        )}
        <div className="stat-card">
          <span className="stat-label">{isStudent ? 'My Percentage' : 'Avg Class Attendance'}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle color="var(--success)" size={28} />
            <span className="stat-value">{avgAttendance}%</span>
          </div>
        </div>
        <div className="stat-card" style={{ borderColor: lowAttendanceStudents.length > 0 ? 'var(--danger)' : 'var(--border)' }}>
          <span className="stat-label">Action Required (&lt;75%)</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle color="var(--danger)" size={28} />
            <span className="stat-value" style={{ color: 'var(--danger)' }}>{lowAttendanceStudents.length}</span>
          </div>
        </div>
      </div>

      {isStudent && (
        <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={24} color="var(--primary)" /> 
            Today's Schedule ({today})
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Check your classes for today. Don't be late!
          </p>
          {todaysClasses.length > 0 ? (
            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
              {todaysClasses.map((cls, idx) => (
                <div key={idx} style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '0.75rem', borderRadius: '50%', color: 'var(--primary)' }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{cls.subject}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{cls.time} • {cls.room}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius)', color: 'var(--text-muted)', textAlign: 'center' }}>
              No classes scheduled for today! Enjoy your day off.
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h2>{isStudent ? 'My Detailed Records' : 'Student List'}</h2>
        <div className="table-container">
          {loading ? (
            <div className="loading">Fetching records...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  {!isStudent && <th>Roll Number</th>}
                  {!isStudent && <th>Name</th>}
                  <th>Subject</th>
                  <th>Attended</th>
                  <th>Missed</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {displayStudents.map((student) => (
                  <tr key={student._id}>
                    {!isStudent && <td>{student.rollNumber}</td>}
                    {!isStudent && <td style={{ fontWeight: 500 }}>{student.name}</td>}
                    <td>{subject}</td>
                    <td style={{color: 'var(--success)'}}>{student.presentClasses}</td>
                    <td style={{color: 'var(--danger)'}}>{student.missedClasses}</td>
                    <td>{student.totalClasses}</td>
                    <td>{student.percentage}%</td>
                    <td>
                      {student.percentage >= 75 ? (
                        <span className="badge success">Safe</span>
                      ) : (
                        <span className="badge danger">Warning</span>
                      )}
                    </td>
                  </tr>
                ))}
                {displayStudents.length === 0 && (
                  <tr>
                    <td colSpan={isStudent ? 6 : 8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No records found for {subject}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

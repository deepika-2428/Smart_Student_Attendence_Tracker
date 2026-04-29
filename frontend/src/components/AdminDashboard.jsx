import React, { useState, useEffect, useContext } from 'react';
import { Shield, Plus, Trash2, Calendar } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function AdminDashboard() {
  const { token } = useContext(AuthContext);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }));
  
  const [formData, setFormData] = useState({
    dayOfWeek: selectedDay,
    subject: 'General',
    time: '',
    roomNumber: ''
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchSchedules();
  }, [selectedDay]);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/schedule/${selectedDay}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSchedules(data);
      }
    } catch (err) {
      console.error('Error fetching schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/schedule`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setFormData({ ...formData, time: '', roomNumber: '' });
        fetchSchedules();
      } else {
        alert('Failed to add schedule');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this scheduled class?')) return;
    try {
      const response = await fetch(`${API_URL}/schedule/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchSchedules();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem'}}>
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '50%', color: '#ef4444' }}>
          <Shield size={32} />
        </div>
        <div>
          <h1>Administrator Dashboard</h1>
          <p style={{color: 'var(--text-muted)'}}>Manage university class schedules and room allotments</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Add Schedule Form */}
        <div className="card">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Plus size={20} color="var(--primary)" /> Add Class Schedule
          </h2>
          <form onSubmit={handleAddSchedule}>
            <div className="form-group">
              <label>Day of Week</label>
              <select className="custom-select" required value={formData.dayOfWeek} onChange={(e) => setFormData({...formData, dayOfWeek: e.target.value})}>
                {daysOfWeek.map(day => <option key={day} value={day}>{day}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label>Subject / Class Name</label>
              <select className="custom-select" required value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})}>
                <option value="General">General</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Computer Science">Computer Science</option>
              </select>
            </div>

            <div className="form-group">
              <label>Time Slot (e.g. 10:00 AM)</label>
              <input type="text" required placeholder="09:00 AM - 10:30 AM" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} />
            </div>

            <div className="form-group">
              <label>Room / Hall Allotment</label>
              <input type="text" required placeholder="Room 101, Lab 3..." value={formData.roomNumber} onChange={(e) => setFormData({...formData, roomNumber: e.target.value})} />
            </div>

            <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
              Schedule Class
            </button>
          </form>
        </div>

        {/* Schedule List */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} color="var(--primary)" /> Scheduled Classes
            </h2>
            <select className="custom-select" style={{ width: 'auto' }} value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}>
              {daysOfWeek.map(day => <option key={day} value={day}>{day}</option>)}
            </select>
          </div>

          <div className="table-container">
            {loading ? (
              <div className="loading">Fetching schedule...</div>
            ) : schedules.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Time</th>
                    <th>Room</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule) => (
                    <tr key={schedule._id}>
                      <td style={{ fontWeight: 'bold' }}>{schedule.subject}</td>
                      <td>{schedule.time}</td>
                      <td>{schedule.roomNumber}</td>
                      <td>
                        <button 
                          onClick={() => handleDelete(schedule._id)} 
                          style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No classes scheduled for {selectedDay}.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;

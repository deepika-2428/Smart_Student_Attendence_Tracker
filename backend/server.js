const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Schedule = require('./models/Schedule');

const JWT_SECRET = process.env.JWT_SECRET || 'hackathon_super_secret';

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_db';
mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB Connected successfully to:', mongoURI.includes('localhost') ? 'Local DB' : 'Atlas Cloud'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// Auth Middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, role, rollNumber } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, password: hashedPassword, role, rollNumber });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: newUser.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: newUser._id, name, email, role, rollNumber } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User does not exist' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, rollNumber: user.rollNumber } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Students Route
app.get('/api/students', auth, async (req, res) => {
  try {
    const query = req.user.role === 'student' ? { _id: req.user.id } : { role: 'student' };
    const students = await User.find(query).select('-password');
    
    const subject = req.query.subject || 'General';

    const studentData = await Promise.all(students.map(async (student) => {
      const records = await Attendance.find({ studentId: student._id, subject });
      const totalClasses = records.length;
      const presentClasses = records.filter(r => r.status === 'present').length;
      const percentage = totalClasses === 0 ? 100 : Math.round((presentClasses / totalClasses) * 100);
      
      return {
        _id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        percentage,
        totalClasses,
        presentClasses,
        missedClasses: totalClasses - presentClasses
      };
    }));
    
    res.json(studentData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Attendance Routes
app.post('/api/attendance', auth, async (req, res) => {
  if (req.user.role === 'student') return res.status(403).json({ msg: 'Students cannot mark attendance' });
  
  try {
    const { date, subject, records } = req.body; 
    
    for (let record of records) {
      const existing = await Attendance.findOne({ date, studentId: record.studentId, subject });
      if (existing) {
        existing.status = record.status;
        await existing.save();
      } else {
        const newAttendance = new Attendance({
          date,
          studentId: record.studentId,
          subject,
          status: record.status
        });
        await newAttendance.save();
      }
    }
    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/attendance/:date/:subject', auth, async (req, res) => {
  try {
    const { date, subject } = req.params;
    const records = await Attendance.find({ date, subject });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Schedule Routes
app.get('/api/schedule/:day', auth, async (req, res) => {
  try {
    const schedules = await Schedule.find({ dayOfWeek: req.params.day });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/schedule', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Only admins can add schedules' });
  try {
    const { dayOfWeek, subject, time, roomNumber } = req.body;
    const newSchedule = new Schedule({ dayOfWeek, subject, time, roomNumber });
    await newSchedule.save();
    res.json(newSchedule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/schedule/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Only admins can delete schedules' });
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Schedule deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Production Server running on port ${PORT}`));

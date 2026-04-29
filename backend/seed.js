const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Attendance = require('./models/Attendance');

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_db';

const studentsList = [
  "James Smith", "Emily Johnson", "Michael Williams", "Sarah Brown", 
  "David Jones", "Jessica Garcia", "John Martinez", "Ashley Rodriguez", 
  "Robert Hernandez", "Amanda Lopez", "William Gonzalez", "Melissa Wilson", 
  "Richard Anderson", "Deborah Thomas", "Joseph Taylor", "Stephanie Moore", 
  "Thomas Jackson", "Rebecca Martin", "Charles Lee", "Laura Perez"
];

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('Connected!');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Attendance.deleteMany({});

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    // Create Admin and Faculty
    console.log('Creating Admin and Faculty accounts...');
    await User.create({
      name: "Admin User",
      email: "admin@college.edu",
      password: defaultPassword,
      role: "admin"
    });

    await User.create({
      name: "Dr. Alan Turing",
      email: "faculty@college.edu",
      password: defaultPassword,
      role: "faculty"
    });

    // Create 20 Students
    console.log('Creating 20 Student accounts...');
    const createdStudents = [];
    for (let i = 0; i < studentsList.length; i++) {
      const student = await User.create({
        name: studentsList[i],
        email: `student${i + 1}@college.edu`,
        password: defaultPassword,
        role: "student",
        rollNumber: `CS2026${String(i + 1).padStart(3, '0')}`
      });
      createdStudents.push(student);
    }

    // Create realistic attendance records for the past 10 days
    console.log('Generating dummy attendance records...');
    const subjects = ['Mathematics', 'Physics', 'Computer Science'];
    const statuses = ['present', 'absent', 'present', 'present']; // 75% chance of being present

    for (const subject of subjects) {
      for (let day = 1; day <= 10; day++) {
        // Create a date for the past 10 days
        const dateObj = new Date();
        dateObj.setDate(dateObj.getDate() - day);
        const dateStr = dateObj.toISOString().split('T')[0];

        const records = createdStudents.map(student => {
          // Add some randomness so a few students fall below 75%
          const isAtRisk = student.name === "David Jones" || student.name === "Amanda Lopez";
          const randomStatus = isAtRisk 
            ? (Math.random() > 0.4 ? 'absent' : 'present') // High chance of absent
            : statuses[Math.floor(Math.random() * statuses.length)]; // Normal chance

          return {
            date: dateStr,
            studentId: student._id,
            subject: subject,
            status: randomStatus
          };
        });

        await Attendance.insertMany(records);
      }
    }

    console.log('✅ Database seeded successfully!');
    console.log('--------------------------------------------------');
    console.log('Test Accounts (Password for all: password123)');
    console.log('Admin: admin@college.edu');
    console.log('Faculty: faculty@college.edu');
    console.log('Student 1: student1@college.edu');
    console.log('Student 2: student2@college.edu');
    console.log('--------------------------------------------------');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

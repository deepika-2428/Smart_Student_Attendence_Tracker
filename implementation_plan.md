# Smart Attendance System - Hackathon Implementation Plan

This document outlines the implementation plan to build the "Smart Attendance System" for the IMPACTUS hackathon within the tight 7-hour constraint. The project will be split into a frontend (deployed to Vercel) and a backend (deployed to Render).

## User Review Required

> [!IMPORTANT]  
> Because we only have 7 hours, keeping the scope extremely focused on the Minimum Viable Product (MVP) is critical. The proposed tech stack is React (Vite) with Vanilla CSS for the frontend, and Node.js/Express for the backend. 
> 
> Please review the features and tech stack below and confirm if you approve so we can begin coding immediately!

## Open Questions

> [!WARNING]  
> 1. **Database:** I recommend using **MongoDB (via MongoDB Atlas)** for the backend because it requires zero local setup and integrates perfectly with Render. Are you comfortable with MongoDB?
> 2. **Authentication:** For a 7-hour hackathon, implementing secure login/auth can eat up a lot of time. I recommend we build a **single Admin Dashboard** (assuming the user is a Teacher) without a complex login system for the MVP. Is this acceptable?
> 3. **Threshold:** I will set the alert threshold to **75%**. Let me know if it should be different.

## Proposed Changes

We will create two separate folders in your workspace: `frontend` and `backend`. We will initialize these projects and set them up as a single monorepo for easy pushing to GitHub.

---

### Backend (Node.js + Express)
The backend will expose REST APIs to manage students and attendance, designed to be deployed on Render as a Web Service.

#### [NEW] `backend/server.js`
Main entry point for the Express server. Handles API routing, CORS (to allow requests from Vercel), and database connection.

#### [NEW] `backend/models/Student.js`
Mongoose schema for storing student details (Name, Roll Number).

#### [NEW] `backend/models/Attendance.js`
Mongoose schema for storing attendance records (Date, Student ID, Status).

#### [NEW] `backend/controllers/attendanceController.js`
Business logic for saving daily attendance, calculating attendance percentages, and identifying students who fall below the alert threshold.

---

### Frontend (React + Vite + Vanilla CSS)
The frontend will provide a modern, visually appealing UI. As requested, we will focus on high-quality aesthetics using Vanilla CSS to create a premium feel that will wow the hackathon judges.

#### [NEW] `frontend/src/App.jsx`
Main application component, handling navigation between the Attendance Marking view and the Summary Dashboard.

#### [NEW] `frontend/src/index.css`
Core design system implementing a premium dark-mode aesthetic with vibrant accent colors, smooth glassmorphism effects, and dynamic hover animations. 

#### [NEW] `frontend/src/components/Dashboard.jsx`
Displays a grid/table of all students, their overall attendance percentage, and generates highly visible alerts (e.g., pulsing red indicators) for students below the threshold.

#### [NEW] `frontend/src/components/MarkAttendance.jsx`
A clean, toggle-based interface to quickly mark students as present or absent for a selected date.

## Verification Plan

### Manual Verification (Local)
1. Run backend (`npm start`) and frontend (`npm run dev`) locally.
2. Add a few test students.
3. Mark attendance across multiple days.
4. Verify that the percentage calculates correctly and the UI correctly highlights students below 75%.

### Deployment Verification
1. Push the entire codebase to GitHub.
2. Connect the `frontend` folder to Vercel and deploy.
3. Connect the `backend` folder to Render and deploy.
4. Add the deployed backend URL to the Vercel environment variables and verify end-to-end functionality on the live internet.

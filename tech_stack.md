# Project Tech Stack

## Domain: Web & Campus Life
**Project:** Smart Attendance System

This document outlines the technology stack and features used to build the Smart Attendance System.

### 1. Frontend Architecture
The frontend is built for high performance and visual excellence, utilizing a sleek dark mode and glassmorphism UI.
*   **Core Framework:** React (via Vite)
*   **Styling:** Vanilla CSS (Custom Design System with CSS Variables, Flexbox/Grid layouts, and Keyframe Animations)
*   **Routing:** React Router DOM (Dynamic Protected Routes)
*   **HTTP Client:** Fetch API
*   **Icons:** Lucide React

### 2. Backend Architecture
The backend is a robust RESTful API.
*   **Runtime Environment:** Node.js
*   **Web Framework:** Express.js
*   **Authentication:** JSON Web Tokens (JWT) & bcryptjs for password hashing
*   **Database:** MongoDB (via Mongoose) / Configurable In-Memory Array for lightweight testing

### 3. Key Standout Features
*   **Role-Based Portals:** Split landing page routing to dedicated dashboards for Students vs Faculty.
*   **Dynamic Daily Schedule:** Students can view their personalized class schedule automatically tailored to the current day of the week.
*   **CSV Data Export:** One-click utility for faculty to generate and download spreadsheet reports of attendance data.
*   **Bulk Attendance Actions:** Faculty can drastically cut down administrative time by marking entire classes as present or absent with a single click.
*   **In-App Alerts:** A dynamic notification panel flags any student whose attendance drops below the critical 75% threshold.

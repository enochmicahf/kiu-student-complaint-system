# Online Student Complaint Registration and Management System

This is a web-based system for Kampala International University (KIU) to manage student complaints efficiently.

## Features
- **User Authentication:** Secure login and registration for students. (Admin roles must be assigned in the database).
- **Complaint Submission:** Students can submit complaints with categories and descriptions.
- **Tracking:** Students can track the status of their complaints.
- **Notifications:** Automated alerts when complaint status is updated.
- **Admin Dashboard:** Staff can manage complaints and view summary reports.
- **Feedback Module:** Students can provide feedback on resolved complaints.

## Tech Stack
- **Frontend:** React, Tailwind CSS, Axios
- **Backend:** Node.js, Express, Knex, SQLite3, JWT

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in the `backend` directory:
   ```
   JWT_SECRET=your-secure-secret-key
   PORT=5000
   ```

3. Seed the admin user:
   ```bash
   node seed_admin.js
   ```

4. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. Start the backend:
   ```bash
   cd backend
   npm start
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm start
   ```

The application will be available at `http://localhost:3000`.
Login with admin: `admin@kiu.ac.ug` / `password`.

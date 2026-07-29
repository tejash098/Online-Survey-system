# Online Survey System

A comprehensive, role-based survey management system designed to streamline the process of assigning, conducting, and reviewing city-wide surveys.

## 🌟 Features

- **Role-Based Access Control (RBAC):** Three distinct user roles—Admin, Supervisor, and Surveyor—each with specific permissions.
- **Secure Authentication:** Token-based login/logout system using JWT (JSON Web Tokens) and bcrypt for password hashing.
- **Workflow Management:**
  - **Admin:** Creates supervisors, assigns sets of cities to them, and can view remarks for all cities.
  - **Supervisor:** Creates surveyors, assigns individual cities to them, and reviews submitted survey remarks. Supervisors can approve remarks to close a survey or return them with improvement comments.
  - **Surveyor:** Conducts surveys for assigned cities, entering details like cleanliness standards, visiting places, and population. Updates remarks based on supervisor feedback.
- **Data Isolation:** Supervisors and surveyors can only view remarks for their assigned cities.
- **Reporting:** Export survey data to PDF.

## 🚀 Tech Stack

- **Frontend:** React.js, React Router DOM, jsPDF (for reporting)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Security:** Helmet, Express Rate Limit, JWT, bcrypt

## 📁 Project Structure

- `/src` & `/public`: React frontend source files.
- `/backend`: Node.js & Express backend server.
- `survey_db.sql`: MySQL database dump for easy setup.

## 🛠️ Setup Instructions

### 1. Database Setup
1. Install MySQL and ensure the service is running.
2. Create a new database.
3. Import the provided `survey_db.sql` file to set up the necessary tables and schema.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a `.env` file in the `backend` directory and configure your environment variables (e.g., database credentials, JWT secret, server port).
3. (Note: Dependencies for the backend are located in the root `package.json`, so you may run backend from root or install necessary packages if isolated). Currently, the server runs using:
   ```bash
   node server.js
   ```

### 3. Frontend Setup
1. Open a terminal in the root directory.
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm start
   ```
4. The application will be available at `http://localhost:3000`.

## 🔒 Security Features

- **JWT Authentication:** Ensures stateless, secure user sessions.
- **Password Encryption:** Uses bcrypt to hash user passwords before storing them in the database.
- **API Protection:** Implements CORS, Helmet for HTTP headers, and Rate Limiting to protect against common vulnerabilities.

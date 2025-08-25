import React, {  } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import SignupAdmin from "./pages/SignupAdmin";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import SupervisorDashboard from "./pages/SupervisorDashboard";
import SurveyorDashboard from "./pages/SurveyorDashboard";
import AdminSurveyDashboard from "./pages/AdminSurveyDashboard";
import SupervisorReviewDashboard from "./pages/SupervisorReviewDashboard";
import SurveyorSurveyDashboard from "./pages/SurveyorSurveyDashboard";
import ChangePassword from "./pages/ChangePassword";
import "./App.css";

// Utility to get token and role
const getAuthData = () => {
  return {
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),
  };
};

// Protected Route Component
const ProtectedRoute = ({ element, allowedRoles }) => {
  const { token, role } = getAuthData();
  if (!token || !allowedRoles.includes(role)) {
    return <Navigate to="/login" />;
  }
  return element;
};

const App = () => {
  return (
    <Router>
      <Routes>
        {}
        <Route path="/" element={<Navigate to="/login" />} />

        {}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignupAdmin />} />
        <Route path="/change-password" element={<ChangePassword />} />

        {}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute
              element={<AdminDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />
        <Route
          path="/supervisor/dashboard"
          element={
            <ProtectedRoute
              element={<SupervisorDashboard />}
              allowedRoles={["supervisor"]}
            />
          }
        />
        <Route
          path="/surveyor/dashboard"
          element={
            <ProtectedRoute
              element={<SurveyorDashboard />}
              allowedRoles={["surveyor"]}
            />
          }
        />
        <Route
          path="/admin/survey-dashboard"
          element={
            <ProtectedRoute
              element={<AdminSurveyDashboard />}
              allowedRoles={["admin"]}
            />
          }
        />
        <Route
          path="/supervisor/review-dashboard"
          element={
            <ProtectedRoute
              element={<SupervisorReviewDashboard />}
              allowedRoles={["supervisor"]}
            />
          }
        />
        <Route
          path="/surveyor/surveyor-surveys"
          element={
            <ProtectedRoute
              element={<SurveyorSurveyDashboard />}
              allowedRoles={["surveyor"]}
            />
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute
              element={<ChangePassword />}
              allowedRoles={["admin", "supervisor", "surveyor"]}
            />
          }
        />

        {/* Redirect all unknown routes to login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;

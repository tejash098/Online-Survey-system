import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";
import { FaUser, FaEnvelope, FaLock, FaSignature } from "react-icons/fa";

const SignupAdmin = () => {
  const [admin, setAdmin] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setAdmin({ ...admin, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/admin/signup", admin);
      alert("Admin registered successfully!");
      navigate("/login");
    } catch (error) {
      if (error.response && error.response.status === 400) {
        alert("Username already exists. Redirecting to login.");
        navigate("/login");
      } else {
        alert("Error signing up. Try again.");
      }
    }
  };

  return (
    <div className="signup-wrapper">
      <div className="signup-container-modern">
        <h2 className="signup-title">Admin Sign Up</h2>
        <form onSubmit={handleSubmit} className="signup-form">
          <div className="signup-input-group">
            <FaSignature className="signup-icon" />
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              onChange={handleChange}
              required
            />
          </div>
          <div className="signup-input-group">
            <FaEnvelope className="signup-icon" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              required
            />
          </div>
          <div className="signup-input-group">
            <FaUser className="signup-icon" />
            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={handleChange}
              required
            />
          </div>
          <div className="signup-input-group">
            <FaLock className="signup-icon" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit" className="signup-btn">
            Sign Up
          </button>
        </form>
        <div className="signup-footer">
          <p>Already have an account?</p>
          <button
            onClick={() => navigate("/login")}
            className="signup-footer-button"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupAdmin;

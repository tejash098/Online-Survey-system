import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";
import { FaUser, FaLock } from "react-icons/fa";

const Login = () => {
  const [user, setUser] = useState({
    username: "",
    password: "",
    role: "admin",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/login", user);
      console.log("Login Response:", res.data);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", user.role);

      alert("Login successful!");

      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "supervisor") navigate("/supervisor/dashboard");
      else if (user.role === "surveyor") navigate("/surveyor/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      alert(error.response?.data?.message || "Invalid credentials. Try again.");
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-container-modern">
        <h2 className="login-title">Welcome to Online Survey System</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <FaUser className="icon" />
            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <FaLock className="icon" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />
          </div>
          <select name="role" onChange={handleChange} className="role-select">
            <option value="admin">Admin</option>
            <option value="supervisor">Supervisor</option>
            <option value="surveyor">Surveyor</option>
          </select>
          <button type="submit" className="login-btn">
            Login
          </button>
        </form>
        <div className="login-footer">
          <p>Don't have an account?</p>
          <button onClick={() => navigate("/signup")} className="footer-button">
            Sign Up
          </button>
          <p>Forgot password?</p>
          <button
            onClick={() => {console.log("Navigating to change password");
              navigate("/change-password")}}
            className="footer-button"
          >
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;

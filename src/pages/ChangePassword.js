import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";
import { FaUser, FaLock } from "react-icons/fa";

const ChangePassword = () => {
  const [form, setForm] = useState({
    username: "",
    role: "admin",
    newPassword: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/change-password",
        form
      );
      alert(res.data.message);
      navigate("/login");
    } catch (error) {
      console.error("Password change error:", error);
      alert(error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="change-wrapper">
      <div className="change-container">
        <h2 className="change-title">Change Password</h2>
        <form onSubmit={handleSubmit} className="change-form">
          <div className="change-input-group">
            <FaUser className="change-icon" />
            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={handleChange}
              required
            />
          </div>
          <div className="change-input-group">
            <select
              name="role"
              onChange={handleChange}
              className="change-role-select"
              required
            >
              <option value="admin">Admin</option>
              <option value="supervisor">Supervisor</option>
              <option value="surveyor">Surveyor</option>
            </select>
          </div>

          <div className="change-input-group">
            <FaLock className="change-icon" />
            <input
              type="password"
              name="newPassword"
              placeholder="New Password"
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="change-btn">
            Change Password
          </button>
        </form>

        <div className="change-footer">
          <p>Remembered your password?</p>
          <button
            onClick={() => navigate("/login")}
            className="change-footer-button"
          >
            Proceed to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;

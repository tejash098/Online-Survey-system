import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [supervisor, setSupervisor] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const [city, setCity] = useState("");
  const [supervisors, setSupervisors] = useState([]);
  const [cities] = useState(["Patna", "Bhabua", "Sasaram", "Ara", "Buxar"]);

  useEffect(() => {
    fetchSupervisors();
  }, []);

  const fetchSupervisors = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return console.error("No token found");

      const res = await axios.get("http://localhost:5000/api/supervisors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSupervisors(res.data);
    } catch (error) {
      console.error(
        "Error fetching supervisors:",
        error.response?.data || error
      );
    }
  };

  const handleChange = (e) => {
    setSupervisor({ ...supervisor, [e.target.name]: e.target.value });
  };

  const handleCreateSupervisor = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/supervisors", supervisor, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Supervisor created successfully!");
      fetchSupervisors();
    } catch (error) {
      console.error("Error creating supervisor:", error);
      alert(error.response?.data?.message || "Error creating supervisor.");
    }
  };

  const handleAssignCity = async (id) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("No token found. Please log in again.");

      await axios.post(
        "http://localhost:5000/api/assign-city",
        { supervisorId: id, city },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      alert("City assigned successfully!");
      fetchSupervisors();
    } catch (error) {
      console.error("Error assigning city:", error.response?.data || error);
      alert(
        "Error assigning city: " +
          (error.response?.data?.message || "Unknown error")
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="admin-wrapper">
      <div className="admin-dashboard-container">
        <div className="admin-top-bar">
          <button className="admin-logout-button" onClick={handleLogout}>
            Logout
          </button>
          <button
            className="admin-survey-dashboard-button"
            onClick={() => navigate("/admin/survey-dashboard")}
          >
            Go to Survey Dashboard
          </button>
        </div>
        <h2 className="admin-title">Admin Dashboard</h2>

        <div className="admin-form-container">
          <h3>Create Supervisor</h3>
          <form onSubmit={handleCreateSupervisor}>
            <input
              type="text"
              name="name"
              placeholder="Name"
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />
            <button type="submit" className="admin-create-btn">
              Create Supervisor
            </button>
          </form>
        </div>

        <div className="admin-assign-city">
          <h3>Assign City to Supervisor</h3>
          <select
            onChange={(e) => setCity(e.target.value)}
            className="admin-city-select"
          >
            <option value="">Select City</option>
            {cities.map((c, index) => (
              <option key={index} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <h3>Supervisors List</h3>
        <table className="admin-supervisor-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Assigned Cities</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {supervisors.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.username}</td>
                <td>{s.cities ? s.cities.split(",").join(", ") : "None"}</td>
                <td>
                  <button
                    onClick={() => handleAssignCity(s.id)}
                    className="admin-assign-btn"
                  >
                    Assign City
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;

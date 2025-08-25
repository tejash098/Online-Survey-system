import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const [surveyor, setSurveyor] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const [city, setCity] = useState("");
  const [surveyors, setSurveyors] = useState([]);
  const [assignedCities, setAssignedCities] = useState([]);

  useEffect(() => {
    fetchSurveyors();
    fetchAssignedCities();
  }, []);

  const fetchSurveyors = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/surveyors", {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Surveyors Received:", res.data);
      setSurveyors(res.data);
    } catch (error) {
      console.error("Error fetching surveyors:", error.response?.data || error);
    }
  };

  const fetchAssignedCities = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const res = await axios.get(
        "http://localhost:5000/api/supervisor-cities",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Assigned Cities:", res.data);
      setAssignedCities(res.data || []); // ✅ Ensure no errors when empty
    } catch (error) {
      console.error(
        "Error fetching assigned cities:",
        error.response?.data || error
      );
    }
  };

  const handleChange = (e) => {
    setSurveyor({ ...surveyor, [e.target.name]: e.target.value });
  };

  const handleCreateSurveyor = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      await axios.post("http://localhost:5000/api/surveyors", surveyor, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Surveyor created successfully!");
      fetchSurveyors();
      setSurveyor({
        name: "",
        email: "",
        username: "",
        password: "",
      });
    } catch (error) {
      console.error("Error creating surveyor:", error.response?.data || error);
      alert("Error creating surveyor. Check console for details.");
    }
  };

  const handleAssignCity = async (id) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("No token found! Please log in again.");
        return;
      }

      if (!city) {
        alert("Please select a city before assigning.");
        return;
      }

      console.log("🛠 Assign City - Sending Token:", token); // Debugging token

      await axios.post(
        "http://localhost:5000/api/assign-surveyor-city",
        { surveyorId: id, city },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("City assigned successfully!");
      fetchSurveyors();
    } catch (error) {
      console.error("🚨 Error assigning city:", error.response?.data || error);

      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        alert(error.response.data.message);
      } else {
        alert("Error assigning city. See console for details.");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="supervisor-wrapper">
      <div className="supervisor-dashboard-container">
        <div className="supervisor-top-bar">
          <button className="supervisor-logout-button" onClick={handleLogout}>
            Logout
          </button>
          <button
            className="supervisor-dashboard-button"
            onClick={() => navigate("/supervisor/review-dashboard")}
          >
            Go to Survey Dashboard
          </button>
        </div>

        <h2 className="supervisor-title">Supervisor Dashboard</h2>

        {/* Create Surveyor Form */}
        <div className="supervisor-form-container">
          <h3>Create Surveyor</h3>
          <form onSubmit={handleCreateSurveyor}>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={surveyor.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={surveyor.email}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={surveyor.username}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={surveyor.password}
              onChange={handleChange}
              required
            />
            <button type="submit" className="supervisor-create-btn">
              Create Surveyor
            </button>
          </form>
        </div>

        {/* Assign City Dropdown */}
        <div className="supervisor-assign-city">
          <h3>Assign City to Surveyor</h3>
          <select onChange={(e) => setCity(e.target.value)} value={city}>
            <option value="">Select City</option>
            {assignedCities.map((c, index) => (
              <option key={index} value={c.city_name}>
                {c.city_name}
              </option>
            ))}
          </select>
        </div>

        {/* Surveyors Table */}
        <h3>Surveyors List</h3>
        <table className="supervisor-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Assigned City</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {surveyors.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.username}</td>
                <td>{s.cities ? s.cities.split(",").join(", ") : "None"}</td>
                <td>
                  <button
                    onClick={() => handleAssignCity(s.id)}
                    className="supervisor-assign-btn"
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

export default SupervisorDashboard;

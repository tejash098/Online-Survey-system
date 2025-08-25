import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";

const AdminSurveyDashboard = () => {
  const [surveys, setSurveys] = useState([]);
  const [filterCity, setFilterCity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No authentication token found. Please log in again.");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/admin-surveys", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // res.data is already an array of surveys
      if (Array.isArray(res.data)) {
        setSurveys(res.data);
      } else {
        setSurveys([]);
      }
    } catch (error) {
      console.error("Error Fetching Surveys:", error.response?.data || error);
      alert(
        error.response?.data?.message ||
          "Error fetching surveys. Please try again."
      );
    }
  };
  

  const filteredSurveys = surveys.filter((survey) => {
    return (
      (filterCity
        ? survey.city_name.toLowerCase().includes(filterCity.toLowerCase())
        : true) && (filterStatus ? survey.status === filterStatus : true)
    );
  });

  return (
    <div className="admin-wrapper">
      <div className="admin-survey-dashboard-container">
        <div className="admin-survey-header">
          <h2>Admin Survey Dashboard</h2>
          <button
            className="admin-back-button"
            onClick={() => navigate("/admin/dashboard")}
          >
            Back
          </button>
        </div>

        <div className="admin-survey-filters">
          <input
            type="text"
            placeholder="Filter by city"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="admin-filter-input"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="admin-filter-select"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        <table className="admin-survey-table">
          <thead>
            <tr>
              <th>City</th>
              <th>Cleanliness</th>
              <th>Visiting Places</th>
              <th>Population</th>
              <th>Road Quality</th>
              <th>Lighting</th>
              <th>Issues</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredSurveys.length === 0 ? (
              <tr>
                <td colSpan="5">No surveys found</td>
              </tr>
            ) : (
              filteredSurveys.map((survey) => (
                <tr key={survey.id}>
                  <td>{survey.city_name}</td>
                  <td>{survey.cleanliness}</td>
                  <td>{survey.visiting_places}</td>
                  <td>{survey.population}</td>
                  <td>{survey.road_infrastructure_quality}</td>
                  <td>{survey.street_lighting_condition}</td>
                  <td>{survey.local_issues_noticed}</td>
                  <td>{survey.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminSurveyDashboard;

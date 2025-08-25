import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./surveyor.css";

const SurveyorDashboard = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [remarks, setRemarks] = useState({
    cleanliness: "",
    visiting_places: "",
    population: "",
    road_infrastructure_quality: "",
    street_lighting_condition: "",
    local_issues_noticed: "",
  });

  useEffect(() => {
    fetchAssignedCity();
  }, []);

  const fetchAssignedCity = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/surveyor-city", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data && res.data.city_name) {
        setCity(res.data.city_name);
      } else {
        setCity("Not Assigned");
      }
    } catch (error) {
      console.error("Error fetching assigned city:", error);
      setCity("Error Loading City");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRemarks((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitSurvey = async (e) => {
    e.preventDefault();
    console.log("Submit called");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("User not authenticated!");
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/api/submit-survey",
        remarks,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("POST response:", response);

      alert("Survey submitted successfully!");

      setRemarks({
        cleanliness: "",
        visiting_places: "",
        population: "",
        road_infrastructure_quality: "",
        street_lighting_condition: "",
        local_issues_noticed: "",
      });
    } catch (error) {
      console.error("Error submitting survey:", error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Error submitting survey.");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleViewSurvey = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Session expired. Please log in again.");
      navigate("/login");
      return;
    }
    navigate("/surveyor/surveyor-surveys");
  };

  return (
    <div className="surveyor-wrapper">
      <div className="surveyor-dashboard">
        <div className="admin-top-bar">
          <button className="surveyor-logout-button" onClick={handleLogout}>
            Logout
          </button>
          <button
            className="surveyor-survey-dashboard-button"
            onClick={handleViewSurvey}
          >
            View My Surveys
          </button>
        </div>

        <h2>Surveyor Dashboard</h2>
        <h3 style={{ marginBottom: "20px" }}>Assigned City: {city}</h3>

        <form onSubmit={handleSubmitSurvey}>
          <div>
            <label htmlFor="cleanliness">Cleanliness Standards</label>
            <select
              id="cleanliness"
              name="cleanliness"
              value={remarks.cleanliness}
              onChange={handleChange}
              required
            >
              <option value="">Select quality</option>
              <option value="Poor">Poor</option>
              <option value="Average">Average</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
          </div>

          <div>
            <label htmlFor="visiting_places">Visiting Places</label>
            <input
              type="text"
              id="visiting_places"
              name="visiting_places"
              value={remarks.visiting_places}
              onChange={handleChange}
              placeholder="Enter visiting places"
              required
            />
          </div>

          <div>
            <label htmlFor="population">Population</label>
            <input
              type="text"
              id="population"
              name="population"
              value={remarks.population}
              onChange={handleChange}
              placeholder="Enter population"
              required
            />
          </div>

          <div>
            <label htmlFor="road_infrastructure_quality">
              Road Infrastructure Quality
            </label>
            <select
              id="road_infrastructure_quality"
              name="road_infrastructure_quality"
              value={remarks.road_infrastructure_quality}
              onChange={handleChange}
              required
            >
              <option value="">Select quality</option>
              <option value="Poor">Poor</option>
              <option value="Average">Average</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
          </div>

          <div>
            <label htmlFor="street_lighting_condition">
              Street Lighting Condition
            </label>
            <select
              id="street_lighting_condition"
              name="street_lighting_condition"
              value={remarks.street_lighting_condition}
              onChange={handleChange}
              required
            >
              <option value="">Select condition</option>
              <option value="Poor">Poor</option>
              <option value="Average">Average</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
          </div>

          <div>
            <label htmlFor="local_issues_noticed">Local Issues Noticed</label>
            <textarea
              id="local_issues_noticed"
              name="local_issues_noticed"
              value={remarks.local_issues_noticed}
              onChange={handleChange}
              placeholder="Describe any local issues (optional)"
              rows="3"
            ></textarea>
          </div>

          <button type="submit">Submit Survey</button>
        </form>
      </div>
    </div>
  );
};

export default SurveyorDashboard;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./newstyle.css";

const SupervisorReviewDashboard = () => {
  const [surveys, setSurveys] = useState([]);
  const [improvingComment, setImprovingComment] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found. Redirecting to login.");
        return;
      }

      const res = await axios.get(
        "http://localhost:5000/api/supervisor-surveys",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSurveys(res.data.surveys || []);
    } catch (error) {
      console.error("Error fetching surveys:", error.response?.data || error);
    }
  };

  const handleApprove = async (surveyId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/approve-survey",
        { surveyId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(response.data.message || "Survey approved successfully!");
      fetchSurveys();
    } catch (error) {
      alert(error.response?.data?.message || "Error approving survey.");
    }
  };

  const handleReturn = async (surveyId) => {
    try {
      if (!improvingComment.trim()) {
        alert("Please enter an improvement comment before returning.");
        return;
      }

      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:5000/api/return-survey",
        { surveyId, improvingComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(response.data.message || "Survey returned for revision.");
      setImprovingComment("");
      fetchSurveys();
    } catch (error) {
      alert(error.response?.data?.message || "Error returning survey.");
    }
  };

  const navigate = useNavigate();

  const filteredSurveys = surveys.filter((survey) => {
    return (
      (filterCity
        ? survey.city_name.toLowerCase().includes(filterCity.toLowerCase())
        : true) && (filterStatus ? survey.status === filterStatus : true)
    );
  });

  return (
    <div className="supervisor-review-wrapper">
      <div className="supervisor-review-dashboard-container">
        <h2 className="supervisor-review-title">Supervisor Review Dashboard</h2>
        <button
          className="supervisor-review-back-button"
          onClick={() => navigate("/supervisor/dashboard")}
        >
          Back
        </button>

        <div className="supervisor-review-filters">
          <input
            type="text"
            placeholder="Filter by city"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="supervisor-review-filter-city"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="supervisor-review-filter-status"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        {filteredSurveys.length === 0 ? (
          <p className="supervisor-review-no-surveys">No surveys to review</p>
        ) : (
          filteredSurveys.map((survey) => (
            <div key={survey.id} className="supervisor-review-survey-card">
              <h3 className="supervisor-review-city-name">
                {survey.city_name}
              </h3>
              <p>
                <strong>Cleanliness:</strong> {survey.cleanliness}
              </p>
              <p>
                <strong>Visiting Places:</strong> {survey.visiting_places}
              </p>
              <p>
                <strong>Population:</strong> {survey.population}
              </p>
              <p>
                <strong>road_infrastructure_quality:</strong>
                {survey.road_infrastructure_quality}
              </p>
              <p>
                <strong>street_lighting_condition:</strong>
                {survey.street_lighting_condition}
              </p>
              <p>
                <strong>local_issues_noticed:</strong>
                {survey.local_issues_noticed}
              </p>
              <p>
                <strong>Status:</strong> {survey.status}
              </p>

              {survey.status === "Pending" && (
                <div className="supervisor-review-action-group">
                  <button
                    className="supervisor-review-approve-button"
                    onClick={() => handleApprove(survey.id)}
                  >
                    Approve
                  </button>
                  <input
                    type="text"
                    placeholder="Improving Comment"
                    value={improvingComment}
                    onChange={(e) => setImprovingComment(e.target.value)}
                    className="supervisor-review-comment-input"
                  />
                  <button
                    className="supervisor-review-return-button"
                    onClick={() => handleReturn(survey.id)}
                  >
                    Return for Revision
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SupervisorReviewDashboard;

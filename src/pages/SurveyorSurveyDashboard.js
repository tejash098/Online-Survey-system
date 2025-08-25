import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./surveyor-surveys.css"; // note new CSS filename
import jsPDF from "jspdf";
import "jspdf-autotable";

const SurveyorSurveyDashboard = () => {
  const [surveys, setSurveys] = useState([]);
  const [filterCity, setFilterCity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found, redirecting to login");
        return;
      }

      const res = await axios.get(
        "http://localhost:5000/api/surveyor-surveys",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSurveys(res.data);
    } catch (error) {
      console.error("Error fetching surveys:", error);
      if (error.response && error.response.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this survey?"
    );
    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/surveyor-surveys/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSurveys((prev) => prev.filter((s) => s.id !== id)); // Remove from UI
    } catch (error) {
      console.error("Error deleting survey:", error);
      alert("Failed to delete survey. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredSurveys = surveys.filter((survey) => {
    return (
      (filterCity
        ? survey.city_name.toLowerCase().includes(filterCity.toLowerCase())
        : true) && (filterStatus ? survey.status === filterStatus : true)
    );
  });

  const navigate = useNavigate();

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Surveyor Surveys Report", 14, 15);

    const tableColumn = [
      "City",
      "Cleanliness",
      "Visiting Places",
      "Population",
      "Road Infra Quality",
      "Street Lighting",
      "Local Issues",
      "Status",
      "Improvement Comment",
    ];

    const tableRows = filteredSurveys.map((survey) => [
      survey.city_name,
      survey.cleanliness,
      survey.visiting_places,
      survey.population,
      survey.road_infrastructure_quality,
      survey.street_lighting_condition,
      survey.local_issues_noticed || "N/A",
      survey.status,
      survey.status === "Returned" ? survey.improving_comment : "N/A",
    ]);

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 160, 133] },
    });

    doc.save("surveyor_surveys.pdf");
  };
  
  return (
    <div className="surveyor-surveys-wrapper">
      <div className="surveyor-surveys-dashboard">
        <h2 className="surveyor-surveys-title">Surveyor Survey Dashboard</h2>
        <div className="surveyor-surveys-top-bar">
          <button
            className="surveyor-surveys-back-btn"
            onClick={() => navigate("/Surveyor/dashboard")}
          >
            Back
          </button>

          <button
            className="surveyor-surveys-download-btn"
            onClick={handleDownloadPDF}
          >
            Download as PDF
          </button>
        </div>

        <div className="surveyor-surveys-filters">
          <input
            type="text"
            placeholder="Filter by city"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        {filteredSurveys.length === 0 ? (
          <p>No surveys found</p>
        ) : (
          filteredSurveys.map((survey) => (
            <div key={survey.id} className="surveyor-survey-card">
              <h3>{survey.city_name}</h3>
              <button
                className="surveyor-survey-delete-btn"
                onClick={() => handleDelete(survey.id)}
                disabled={deletingId === survey.id}
              >
                {deletingId === survey.id ? "Deleting..." : "Delete"}
              </button>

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
              {survey.status === "Returned" && (
                <p>
                  <strong>Improvement Comment:</strong>{" "}
                  {survey.improving_comment}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SurveyorSurveyDashboard;

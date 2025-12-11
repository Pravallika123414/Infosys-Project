import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import "./CitizenDashboard.css";

const CitizenDashboard = () => {
  const [complaintsByStatus, setComplaintsByStatus] = useState([]);
  const [complaintsByCategory, setComplaintsByCategory] = useState([]);
  const [activePage, setActivePage] = useState("dashboard");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "CLEANLINESS",
    location: "",
    file: null,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (activePage === "dashboard") fetchCharts();
  }, [activePage]);

  const fetchCharts = async () => {
    try {
      const statusResponse = await axios.get("http://localhost:8080/api/complaints/status-count");
      const categoryResponse = await axios.get("http://localhost:8080/api/complaints/category-count");
      setComplaintsByStatus(statusResponse.data);
      setComplaintsByCategory(categoryResponse.data);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") {
      setFormData({ ...formData, file: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("location", formData.location);
    if (formData.file) data.append("file", formData.file);

    try {
      await axios.post("http://localhost:8080/api/complaints", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Complaint submitted successfully!");
      setFormData({
        title: "",
        description: "",
        category: "CLEANLINESS",
        location: "",
        file: null,
      });
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Failed to submit complaint. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="citizen-dashboard">
      {/* 🌐 Top Navbar */}
      <nav className="top-navbar">
        <div className="nav-left">
          <h2 className="logo">CivicPulse</h2>
        </div>
        <div className="nav-right">
          <button onClick={() => setActivePage("dashboard")}>Dashboard</button>
          <button onClick={() => setActivePage("submit")}>Submit Complaint</button>
          <button onClick={() => setActivePage("myComplaints")}>My Complaints</button>
          <button onClick={() => setActivePage("profile")}>Profile</button>
          <button className="logout-btn">Logout</button>
        </div>
      </nav>

      {/* 🌟 Main Content */}
      <div className="main-content">
        {activePage === "dashboard" && (
          <div className="dashboard-section">
            <h3 className="section-title">📊 Dashboard Overview</h3>
            <div className="charts-container">
              <div className="chart-card">
                <h4>Complaints by Status</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={complaintsByStatus}>
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#4F46E5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h4>Complaints by Category</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={complaintsByCategory}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {complaintsByCategory.map((_, index) => (
                        <Cell
                          key={index}
                          fill={["#0088FE", "#00C49F", "#FFBB28", "#FF8042"][index % 4]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activePage === "submit" && (
          <div className="complaint-form-container">
            <h2>📝 Submit a Complaint</h2>
            <form onSubmit={handleSubmit} className="complaint-form">
              <label>Title:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />

              <label>Category:</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="CLEANLINESS">Cleanliness</option>
                <option value="WATER_SUPPLY">Water Supply</option>
                <option value="ELECTRICITY">Electricity</option>
                <option value="ROAD_ISSUE">Road Issue</option>
                <option value="TRAFFIC">Traffic</option>
                <option value="OTHER">Other</option>
              </select>

              <label>Location:</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />

              <label>Upload Image:</label>
              <input
                type="file"
                name="file"
                accept="image/*"
                onChange={handleChange}
              />

              <button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Complaint"}
              </button>
            </form>
          </div>
        )}

        {activePage === "myComplaints" && (
          <div className="mycomplaints-section">
            <h3>📋 My Complaints</h3>
            <p>Coming soon...</p>
          </div>
        )}

        {activePage === "profile" && (
          <div className="profile-section">
            <h3>👤 My Profile</h3>
            <p>Profile information will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;

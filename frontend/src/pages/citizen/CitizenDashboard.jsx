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
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";
import ComplaintCard from "../../components/complaints/ComplaintCard";
import "./CitizenDashboard.css";

const COMPLAINT_CATEGORIES = {
  "Roads & Transport": [
    "Potholes",
    "Damaged roads",
    "Road cracking/erosion",
    "Speed breakers required",
    "Traffic congestion",
    "Faulty traffic signals",
    "Street name boards missing",
    "Road flooding",
    "Footpath damaged",
    "Illegal parking",
    "Public transport delay",
    "Bus stop broken/unmaintained"
  ],
  "Street Lights & Electrical": [
    "Street light not working",
    "Flickering lights",
    "Poles bent/damaged",
    "Transformer issues",
    "Frequent power cuts",
    "Electrical hazard exposed wires",
    "Overhead wire problem"
  ],
  "Water Supply": [
    "No water supply",
    "Low pressure",
    "Pipeline leakage",
    "Contaminated water",
    "Irregular water timings",
    "Sewer contamination in water",
    "Water tanker needed"
  ],
  "Waste Management / Garbage": [
    "Garbage not collected",
    "Overflowing dustbins",
    "Burning of garbage",
    "Dead animal removal",
    "No dustbin placed",
    "Drain blocked due to waste",
    "Waste dumped in open area"
  ],
  "Drainage & Sewage": [
    "Blocked drainage",
    "Sewage overflow",
    "Bad smell from drains",
    "Damaged/Collapsed drainage line",
    "Manhole open",
    "Stormwater drain blockage"
  ],
  "Public Health & Sanitation": [
    "Mosquito breeding points",
    "Stray dog menace",
    "Stray cattle issue",
    "Public toilet unclean",
    "Lack of public toilet",
    "Rodent problem",
    "Fogging request"
  ],
  "Building & Property": [
    "Illegal construction",
    "Encroachment on public land",
    "Dangerous building structure",
    "Unauthorized shops",
    "Violation of building rules"
  ],
  "Environment & Pollution": [
    "Air pollution complaint",
    "Water pollution complaint",
    "Noise pollution",
    "Illegal dumping near lakes/rivers",
    "Tree cutting",
    "Need tree pruning",
    "Plantation request"
  ],
  "Citizen Services": [
    "Birth certificate correction",
    "Death certificate correction",
    "Property tax issue",
    "Marriage certificate delay",
    "Aadhaar services issues",
    "Public grievance follow-up"
  ],
  "Safety & Security": [
    "Street unsafe at night",
    "CCTV not working",
    "Theft incident reporting",
    "Women safety issues",
    "Eve-teasing/harassment spots",
    "Traffic accident hotspot"
  ],
  "Public Infrastructure": [
    "Park maintenance",
    "Playground repairs",
    "Public gym damaged",
    "Community hall maintenance",
    "Library services",
    "Street furniture damaged"
  ],
  "Gas & Fire Services": [
    "Gas leakage",
    "Fire safety hazard complaint",
    "Blocked fire lane",
    "Fire extinguishers missing in buildings"
  ],
  "Digital & Online Services": [
    "App malfunction",
    "Website error",
    "Payment gateway issue",
    "Complaint status not updating",
    "OTP not received"
  ],
  "Revenue & Taxation": [
    "Wrong property tax amount",
    "Pending tax update request",
    "Trade license issue",
    "Water bill incorrect",
    "Electricity bill overcharge"
  ],
  "Smart City Infrastructure": [
    "Smart poles not working",
    "Wi-Fi hotspot not accessible",
    "Smart kiosk not operational",
    "IoT device malfunction",
    "Digital display broken"
  ],
  "Public Works": [
    "Construction work delay",
    "Road digging not closed",
    "Debris not cleaned",
    "Poor quality construction"
  ],
  "Transport / Mobility": [
    "Auto/cab overcharging",
    "Public bus cleanliness issue",
    "Bus route change request",
    "Metro station cleanliness",
    "Bike-sharing docking issue"
  ]
};

const CitizenDashboard = () => {
  const [complaintsByStatus, setComplaintsByStatus] = useState([]);
  const [complaintsByCategory, setComplaintsByCategory] = useState([]);
  const [activePage, setActivePage] = useState("dashboard");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    subcategory: "",
    location: "",
    file: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [myComplaints, setMyComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [categoryChartType, setCategoryChartType] = useState('pie'); // 'pie', 'bar', 'line'
  const [statusChartType, setStatusChartType] = useState('bar'); // 'bar', 'pie', 'line'
  const [timeFilter, setTimeFilter] = useState('monthly'); // 'weekly', 'monthly', 'yearly'
  const navigate = useNavigate();

  useEffect(() => {
    if (activePage === "dashboard") fetchCharts();
    if (activePage === "myComplaints") fetchMyComplaints();
  }, [activePage]);

  const fetchCharts = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.id) {
        console.error("User not found");
        return;
      }

      // Fetch user-specific chart data
      const statusResponse = await axios.get(`http://localhost:8080/api/complaints/status-count/user/${user.id}`);
      const categoryResponse = await axios.get(`http://localhost:8080/api/complaints/category-count/user/${user.id}`);
      setComplaintsByStatus(statusResponse.data);
      setComplaintsByCategory(categoryResponse.data);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  const fetchMyComplaints = async () => {
    try {
      setLoadingComplaints(true);
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.id) {
        console.error("User not found");
        return;
      }
      const response = await axios.get(`http://localhost:8080/api/complaints/user/${user.id}`);
      setMyComplaints(response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) {
      console.error("Error fetching my complaints:", error);
    } finally {
      setLoadingComplaints(false);
    }
  };

  // Filter complaints by time period
  const getFilteredComplaintsByTime = () => {
    const now = new Date();
    let startDate;

    switch (timeFilter) {
      case 'weekly':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    }

    return myComplaints.filter(complaint => {
      const complaintDate = new Date(complaint.createdAt);
      return complaintDate >= startDate;
    });
  };

  // Get filtered category data for time-based chart
  const getFilteredCategoryData = () => {
    const filtered = getFilteredComplaintsByTime();
    const categoryCounts = {};

    filtered.forEach(complaint => {
      const category = complaint.category;
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });

    return Object.keys(categoryCounts).map(category => ({
      category: category,
      count: categoryCounts[category]
    }));
  };


  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") {
      setFormData({ ...formData, file: files[0] });
    } else if (name === "category") {
      // Reset subcategory when category changes
      setFormData({ ...formData, category: value, subcategory: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFeedbackSubmit = async (complaintId, rating, feedbackComment) => {
    try {
      await axios.post(`http://localhost:8080/api/complaints/${complaintId}/feedback`, null, {
        params: {
          rating: rating,
          feedbackComment: feedbackComment
        }
      });
      // Refresh complaints to show updated feedback
      fetchMyComplaints();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback');
    }
  };

  const handleReopenComplaint = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('status', 'Pending');

      await axios.post(`http://localhost:8080/api/complaints/${complaintId}/update`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      alert("Successfully Reopened Complaint"); // Success message
      // Refresh complaints to show updated status
      fetchMyComplaints();
    } catch (error) {
      console.error('Error reopening complaint:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to reopen complaint';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("subcategory", formData.subcategory);
    data.append("location", formData.location);

    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.id) {
      data.append("userId", user.id);
    }

    if (formData.file) data.append("file", formData.file);

    try {
      await axios.post("http://localhost:8080/api/complaints/create", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Complaint submitted successfully!");
      setFormData({
        title: "",
        description: "",
        category: "",
        subcategory: "",
        location: "",
        file: null,
      });
      // Stay on the submit page - user can submit another complaint or navigate manually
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
          <button onClick={() => setActivePage("feedback")}>Feedback</button>
          <button onClick={() => setActivePage("profile")}>Profile</button>

          <button className="logout-btn" onClick={() => navigate('/login')}>Logout</button>
        </div>
      </nav>

      {/* 🌟 Main Content */}
      <div className="main-content">
        {activePage === "dashboard" && (
          <div className="dashboard-section">
            <h3 className="section-title">📊 Smart City Dashboard - Citizen</h3>

            {/* Top Row - 3 Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '24px' }}>

              {/* Card 1: Complaint Types Chart (Pie) */}
              <div className="chart-card">
                <h4>Complaint Types Chart</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={complaintsByCategory}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry) => {
                        const total = complaintsByCategory.reduce((sum, item) => sum + item.count, 0) || 1;
                        const percentage = ((entry.count / total) * 100).toFixed(1);
                        return `${percentage}%`;
                      }}
                    >
                      {complaintsByCategory.map((_, index) => (
                        <Cell
                          key={index}
                          fill={["#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"][index % 8]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, props) => {
                        const total = complaintsByCategory.reduce((sum, item) => sum + item.count, 0) || 1;
                        const percentage = ((value / total) * 100).toFixed(1);
                        return [`${value} (${percentage}%)`, name];
                      }}
                    />
                    <Legend
                      layout="vertical"
                      align="right"
                      verticalAlign="middle"
                      wrapperStyle={{ fontSize: '11px', paddingLeft: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Card 2: Complaint Status Chart (Bar) */}
              <div className="chart-card">
                <h4>Complaint Status Chart</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={complaintsByStatus}>
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip
                      formatter={(value, name, props) => {
                        const total = complaintsByStatus.reduce((sum, item) => sum + item.count, 0) || 1;
                        const percentage = ((value / total) * 100).toFixed(1);
                        return [`${value} (${percentage}%)`, 'Count'];
                      }}
                    />
                    <Bar dataKey="count" fill="#065f46" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Card 3: Stats */}
              <div className="chart-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#64748b' }}>Complaints</h4>
                  <div style={{
                    width: '120px',
                    height: '120px',
                    border: '8px solid #e5e7eb',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto'
                  }}>
                    <h2 style={{ margin: 0, fontSize: '48px', color: '#1e293b', fontWeight: '700' }}>
                      {myComplaints.length}
                    </h2>
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#64748b' }}>This Week</h4>
                  <div style={{
                    width: '120px',
                    height: '120px',
                    border: '8px solid #e5e7eb',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto'
                  }}>
                    <h2 style={{ margin: 0, fontSize: '48px', color: '#1e293b', fontWeight: '700' }}>
                      {myComplaints.filter(c => {
                        const weekAgo = new Date();
                        weekAgo.setDate(weekAgo.getDate() - 7);
                        return new Date(c.createdAt) >= weekAgo;
                      }).length}
                    </h2>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row - 2 Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

              {/* Card 4: Complaint Types Chart with Time Filter */}
              <div className="chart-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h4 style={{ margin: 0 }}>Complaint Types Chart ({timeFilter.charAt(0).toUpperCase() + timeFilter.slice(1)})</h4>
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '14px',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getFilteredCategoryData()}>
                    <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip
                      formatter={(value, name, props) => {
                        const filteredData = getFilteredCategoryData();
                        const total = filteredData.reduce((sum, item) => sum + item.count, 0) || 1;
                        const percentage = ((value / total) * 100).toFixed(1);
                        return [`${value} (${percentage}%)`, 'Count'];
                      }}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Card 5: Share Feedback Buttons */}
              <div className="chart-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '48px' }}>
                <h4 style={{ marginTop: 0, marginBottom: '32px', fontSize: '20px', color: '#1e293b' }}>Share Feedback</h4>

                <button
                  onClick={() => navigate('/citizen/resolved-complaints')}
                  style={{
                    width: '100%',
                    maxWidth: '300px',
                    padding: '16px 24px',
                    background: '#06b6d4',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '15px',
                    marginBottom: '16px',
                    boxShadow: '0 4px 6px rgba(6, 182, 212, 0.3)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 12px rgba(6, 182, 212, 0.4)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 6px rgba(6, 182, 212, 0.3)';
                  }}
                >
                  Check the Resolved Grievances
                </button>

                <button
                  onClick={() => setActivePage("feedback")}
                  style={{
                    width: '100%',
                    maxWidth: '300px',
                    padding: '16px 24px',
                    background: '#06b6d4',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '15px',
                    boxShadow: '0 4px 6px rgba(6, 182, 212, 0.3)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 12px rgba(6, 182, 212, 0.4)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 6px rgba(6, 182, 212, 0.3)';
                  }}
                >
                  Check Your Submitted Feedback
                </button>
              </div>
            </div>
          </div>
        )}

        {activePage === "submit" && (
          <div className="complaint-form-container" style={{
            maxWidth: '900px',
            margin: '0 auto',
            padding: '40px 20px'
          }}>
            <div style={{
              textAlign: 'center',
              marginBottom: '40px'
            }}>
              <h2 style={{
                fontSize: '32px',
                fontWeight: '700',
                color: '#1e293b',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '36px' }}>📝</span>
                Submit a Complaint
              </h2>
              <p style={{
                color: '#64748b',
                fontSize: '16px',
                maxWidth: '600px',
                margin: '0 auto'
              }}>
                Help us improve your community by reporting issues. We'll address your concerns promptly.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{
              background: 'white',
              padding: '40px',
              borderRadius: '16px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07), 0 10px 20px rgba(0, 0, 0, 0.05)'
            }}>
              {/* Title Field */}
              <div style={{ marginBottom: '28px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#334155',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ color: '#3b82f6' }}>📌</span>
                  Complaint Title
                  <span style={{ color: '#ef4444', fontSize: '18px' }}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Broken street light on Main Street"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    fontSize: '15px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              {/* Description Field */}
              <div style={{ marginBottom: '28px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#334155',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ color: '#3b82f6' }}>📄</span>
                  Description
                  <span style={{ color: '#ef4444', fontSize: '18px' }}>*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  required
                  placeholder="Provide detailed information about the issue, including when it started and how it affects you..."
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    fontSize: '15px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    minHeight: '120px'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              {/* Category and Subcategory - Side by Side */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '28px'
              }}>
                {/* Category */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '15px',
                    fontWeight: '600',
                    color: '#334155',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span style={{ color: '#3b82f6' }}>🏷️</span>
                    Category
                    <span style={{ color: '#ef4444', fontSize: '18px' }}>*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      fontSize: '15px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      outline: 'none',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                      backgroundColor: 'white',
                      cursor: 'pointer'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  >
                    <option value="">Select Category</option>
                    {Object.keys(COMPLAINT_CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Subcategory */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '15px',
                    fontWeight: '600',
                    color: '#334155',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span style={{ color: '#3b82f6' }}>🔖</span>
                    Subcategory
                    <span style={{ color: '#ef4444', fontSize: '18px' }}>*</span>
                  </label>
                  <select
                    name="subcategory"
                    value={formData.subcategory}
                    onChange={handleChange}
                    required
                    disabled={!formData.category}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      fontSize: '15px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '10px',
                      outline: 'none',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                      backgroundColor: formData.category ? 'white' : '#f8fafc',
                      cursor: formData.category ? 'pointer' : 'not-allowed',
                      opacity: formData.category ? 1 : 0.6
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  >
                    <option value="">Select Subcategory</option>
                    {formData.category && COMPLAINT_CATEGORIES[formData.category].map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Location Field */}
              <div style={{ marginBottom: '28px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#334155',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ color: '#3b82f6' }}>📍</span>
                  Location
                  <span style={{ color: '#ef4444', fontSize: '18px' }}>*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Near City Park, Main Street, Block A"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    fontSize: '15px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '10px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              {/* Upload Image Field */}
              <div style={{ marginBottom: '32px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#334155',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ color: '#3b82f6' }}>📷</span>
                  Upload Image (Optional)
                </label>
                <div style={{
                  position: 'relative',
                  border: '2px dashed #cbd5e1',
                  borderRadius: '10px',
                  padding: '30px',
                  textAlign: 'center',
                  backgroundColor: '#f8fafc',
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.backgroundColor = '#eff6ff';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = '#cbd5e1';
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                  }}
                >
                  <input
                    type="file"
                    name="file"
                    accept="image/*"
                    onChange={handleChange}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ fontSize: '40px', marginBottom: '10px' }}>📁</div>
                  <p style={{ margin: '0 0 5px 0', fontSize: '15px', fontWeight: '600', color: '#475569' }}>
                    {formData.file ? formData.file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>
                    PNG, JPG, JPEG up to 10MB
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: 'white',
                  background: submitting ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: submitting ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}
                onMouseOver={(e) => {
                  if (!submitting) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!submitting) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                  }
                }}
              >
                {submitting ? (
                  <>
                    <span style={{
                      display: 'inline-block',
                      width: '18px',
                      height: '18px',
                      border: '3px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite'
                    }}></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: '20px' }}>✓</span>
                    Submit Complaint
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {activePage === "myComplaints" && (
          <div className="my-complaints-section">
            <h2>📋 My Complaints</h2>
            {loadingComplaints ? (
              <p>Loading your complaints...</p>
            ) : myComplaints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                <p style={{ fontSize: '18px', marginBottom: '10px' }}>No complaints submitted yet.</p>
                <p>Submit your first complaint to track it here!</p>
                <button
                  onClick={() => setActivePage("submit")}
                  style={{
                    marginTop: '20px',
                    padding: '10px 20px',
                    background: '#4F46E5',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Submit Complaint
                </button>
              </div>
            ) : (
              <div className="complaints-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px', marginTop: '20px' }}>
                {myComplaints.map((complaint) => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    onFeedbackSubmit={handleFeedbackSubmit}
                    onReopenComplaint={handleReopenComplaint}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activePage === "feedback" && (
          <div className="feedback-section">
            <h2>📢 My Feedback</h2>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>View all your feedback on resolved complaints</p>
            {loadingComplaints ? (
              <p>Loading feedback...</p>
            ) : (
              <div className="feedback-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                {myComplaints
                  .filter(c => c.status === 'Resolved' && c.rating && c.rating > 0)
                  .map((complaint) => (
                    <div key={complaint.id} style={{
                      background: 'white',
                      padding: '20px',
                      borderRadius: '10px',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                      borderLeft: `4px solid ${complaint.rating <= 2 ? '#ef4444' : '#10b981'}`
                    }}>
                      <h3 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>{complaint.title}</h3>
                      <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '15px' }}>
                        Resolved on {new Date(complaint.updatedAt).toLocaleDateString()}
                      </p>

                      <div style={{
                        padding: '15px',
                        background: complaint.rating <= 2 ? '#fef2f2' : '#f0fdf4',
                        borderRadius: '8px',
                        marginBottom: '10px'
                      }}>
                        <p style={{ margin: '0 0 8px 0', fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
                          Your Rating:
                        </p>
                        <div style={{ fontSize: '24px', color: '#f59e0b', marginBottom: '10px' }}>
                          {'★'.repeat(complaint.rating)}
                          <span style={{ color: '#e2e8f0' }}>{'★'.repeat(5 - complaint.rating)}</span>
                        </div>
                        {complaint.feedbackComment && (
                          <>
                            <p style={{ margin: '0 0 5px 0', fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
                              Your Comment:
                            </p>
                            <p style={{
                              margin: 0,
                              fontSize: '14px',
                              color: '#475569',
                              fontStyle: 'italic',
                              padding: '10px',
                              background: 'white',
                              borderRadius: '6px'
                            }}>
                              "{complaint.feedbackComment}"
                            </p>
                          </>
                        )}
                      </div>

                      {complaint.rating <= 2 && (
                        <div style={{
                          padding: '10px',
                          background: '#fef2f2',
                          borderRadius: '6px',
                          border: '1px solid #fecaca'
                        }}>
                          <p style={{ margin: 0, fontSize: '13px', color: '#991b1b' }}>
                            ⚠️ Low rating - You can reopen this complaint from "My Complaints" section
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                {myComplaints.filter(c => c.status === 'Resolved' && c.rating && c.rating > 0).length === 0 && (
                  <div style={{
                    gridColumn: '1 / -1',
                    textAlign: 'center',
                    padding: '40px',
                    color: '#64748b'
                  }}>
                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>No feedback submitted yet.</p>
                    <p>Provide feedback on resolved complaints to see them here!</p>
                  </div>
                )}
              </div>
            )}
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

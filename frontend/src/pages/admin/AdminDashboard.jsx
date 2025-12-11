import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [complaintsByStatus, setComplaintsByStatus] = useState([]);
  const [complaintsByCategory, setComplaintsByCategory] = useState([]);
  const [complaintsByCategoryFiltered, setComplaintsByCategoryFiltered] = useState([]);
  const [timeFilter, setTimeFilter] = useState("monthly");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showPriorityModal, setShowPriorityModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showResolutionModal, setShowResolutionModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [resolutionNote, setResolutionNote] = useState("");
  const [viewingImage, setViewingImage] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [announcementType, setAnnouncementType] = useState("Info");

  // Comments State
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedComplaintForComments, setSelectedComplaintForComments] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // Profile State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: ""
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
    fetchOfficers();
    fetchUsers();
    fetchChartData();
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [categoryFilter, statusFilter, complaints]);

  useEffect(() => {
    fetchChartData();
  }, [timeFilter]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:8080/api/complaints");
      setComplaints(response.data);
      setFilteredComplaints(response.data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOfficers = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/users/officers");
      setOfficers(response.data);
    } catch (error) {
      console.error("Error fetching officers:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/users/all");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchChartData = async () => {
    try {
      const statusResponse = await axios.get("http://localhost:8080/api/complaints/status-count");
      const statusOrder = ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"];
      const statusMap = {};
      statusResponse.data.forEach(item => {
        statusMap[item.status] = item.count;
      });
      const statusData = statusOrder.map(status => ({
        name: status,
        count: statusMap[status] || 0
      }));
      setComplaintsByStatus(statusData);

      const categoryResponse = await axios.get("http://localhost:8080/api/complaints/category-count");
      const categoryData = categoryResponse.data.map((item) => ({
        name: item.category,
        value: item.count,
      }));
      setComplaintsByCategory(categoryData);

      // Fetch time-filtered category data
      const timeFilteredResponse = await axios.get(`http://localhost:8080/api/complaints/category-count/time/${timeFilter}`);
      const timeFilteredData = timeFilteredResponse.data.map((item) => ({
        name: item.name,
        value: item.value,
      }));
      setComplaintsByCategoryFiltered(timeFilteredData);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/announcements");
      setAnnouncements(response.data);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim()) {
      alert("Please fill in all fields");
      return;
    }

    try {
      await axios.post("http://localhost:8080/api/announcements/create", {
        title: announcementTitle,
        content: announcementContent,
        type: announcementType
      });
      alert("Announcement posted successfully!");
      setAnnouncementTitle("");
      setAnnouncementContent("");
      setAnnouncementType("Info");
      fetchAnnouncements();
    } catch (error) {
      console.error("Error creating announcement:", error);
      alert("Failed to create announcement");
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8080/api/announcements/${id}`);
      alert("Announcement deleted successfully!");
      fetchAnnouncements();
    } catch (error) {
      console.error("Error deleting announcement:", error);
      alert("Failed to delete announcement");
    }
  };

  const applyFilters = () => {
    let filtered = [...complaints];
    if (categoryFilter) {
      filtered = filtered.filter(c => c.category === categoryFilter);
    }
    if (statusFilter) {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    setFilteredComplaints(filtered);
  };

  const handleAssignComplaint = async () => {
    if (!selectedOfficer) {
      alert("Please select an officer");
      return;
    }

    try {
      let url = `http://localhost:8080/api/complaints/${selectedComplaint.id}/assign?officerId=${selectedOfficer}`;
      if (selectedPriority) {
        url += `&priority=${selectedPriority}`;
      }
      await axios.put(url);
      alert("Complaint assigned successfully!");
      setShowAssignModal(false);
      fetchComplaints();
    } catch (error) {
      console.error("Error assigning complaint:", error);
      alert("Failed to assign complaint");
    }
  };

  const handleUpdatePriority = async () => {
    if (!selectedPriority) {
      alert("Please select a priority");
      return;
    }

    try {
      await axios.put(
        `http://localhost:8080/api/complaints/${selectedComplaint.id}/priority?priority=${selectedPriority}`
      );
      alert("Priority updated successfully!");
      setShowPriorityModal(false);
      fetchComplaints();
    } catch (error) {
      console.error("Error updating priority:", error);
      alert("Failed to update priority");
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus) {
      alert("Please select a status");
      return;
    }

    try {
      await axios.put(
        `http://localhost:8080/api/complaints/${selectedComplaint.id}/status?status=${selectedStatus}`
      );
      alert("Status updated successfully!");
      setShowStatusModal(false);
      fetchComplaints();
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    }
  };

  const handleAddResolution = async () => {
    if (!resolutionNote.trim()) {
      alert("Please enter a resolution note");
      return;
    }

    try {
      await axios.put(
        `http://localhost:8080/api/complaints/${selectedComplaint.id}/resolution?resolutionNote=${encodeURIComponent(resolutionNote)}`
      );
      alert("Resolution added successfully!");
      setShowResolutionModal(false);
      setResolutionNote("");
      fetchComplaints();
    } catch (error) {
      console.error("Error adding resolution:", error);
      alert("Failed to add resolution");
    }
  };

  const openCommentsModal = async (complaint) => {
    setSelectedComplaintForComments(complaint);
    setShowCommentsModal(true);
    fetchComments(complaint.id);
  };

  const fetchComments = async (complaintId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/comments/complaint/${complaintId}`);
      setComments(response.data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    const user = JSON.parse(localStorage.getItem("user"));

    try {
      await axios.post("http://localhost:8080/api/comments", {
        complaintId: selectedComplaintForComments.id,
        userId: user ? user.id : "admin",
        userName: user ? user.name : "Admin",
        userRole: "admin",
        content: newComment
      });
      setNewComment("");
      fetchComments(selectedComplaintForComments.id);
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("Failed to add comment");
    }
  };

  const openProfileModal = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
      console.error("User not found in local storage");
      return;
    }

    try {
      const response = await axios.get(`http://localhost:8080/api/users/${user.id}`);
      const userData = response.data;
      setProfileData({
        name: userData.name || "",
        email: userData.email || "",
        phoneNumber: userData.phoneNumber || "",
        password: "",
        confirmPassword: ""
      });
      setShowProfileModal(true);
    } catch (error) {
      console.error("Error fetching profile:", error);
      // Fallback to local storage
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        password: "",
        confirmPassword: ""
      });
      setShowProfileModal(true);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (profileData.password && profileData.password !== profileData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
      alert("User session invalid. Please login again.");
      return;
    }

    try {
      const response = await axios.put(`http://localhost:8080/api/users/${user.id}`, {
        name: profileData.name,
        phoneNumber: profileData.phoneNumber,
        password: profileData.password
      });

      // Update local storage
      const updatedUser = { ...user, ...response.data };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Profile updated successfully!");
      setShowProfileModal(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logged out successfully!");
    navigate("/login");
  };

  const openAssignModal = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedOfficer(complaint.officerId || "");
    setSelectedPriority(complaint.priority || "Normal");
    setShowAssignModal(true);
  };

  const openPriorityModal = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedPriority(complaint.priority || "");
    setShowPriorityModal(true);
  };

  const openStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedStatus(complaint.status || "");
    setShowStatusModal(true);
  };

  const openResolutionModal = (complaint) => {
    setSelectedComplaint(complaint);
    setResolutionNote(complaint.resolutionNote || "");
    setShowResolutionModal(true);
  };

  const openImageModal = (imageUrl) => {
    if (!imageUrl) {
      alert("No image attached to this complaint.");
      return;
    }
    setViewingImage(imageUrl);
    setShowImageModal(true);
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

  const citizens = users.filter(u => u.role === 'citizen');
  const totalCitizens = citizens.length;
  const totalOfficers = officers.length;
  const totalComplaints = complaints.length;

  return (
    <div className="admin-dashboard">
      <nav className="top-navbar">
        <div className="nav-left">
          <h2 className="logo">CivicPulse Admin</h2>
        </div>
        <div className="nav-right">
          <button
            className={activePage === "dashboard" ? "active" : ""}
            onClick={() => setActivePage("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={activePage === "complaints" ? "active" : ""}
            onClick={() => setActivePage("complaints")}
          >
            Assign Work
          </button>
          <button
            className={activePage === "announcements" ? "active" : ""}
            onClick={() => setActivePage("announcements")}
          >
            📢 Announcements
          </button>
          <button
            className="profile-btn"
            onClick={openProfileModal}
            style={{ backgroundColor: '#4F46E5', color: 'white', marginRight: '10px', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
          >
            👤 Profile
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="main-content">
        {activePage === "dashboard" && (
          <div className="dashboard-section">
            <h3>📊 System Overview</h3>
            <div className="charts-container">
              <div className="chart-card">
                <h4>Complaints by Status</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={complaintsByStatus}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#4F46E5" name="Complaints" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h4>Complaints by Category</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={complaintsByCategory}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {complaintsByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="charts-row" style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
              <div className="chart-card full-width-chart" style={{ flex: 2, minWidth: '300px' }}>
                <div className="chart-header">
                  <h4>Complaint Types Over Time</h4>
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    className="chart-filter"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={complaintsByCategoryFiltered}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#10b981" name="Complaints" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="stats-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px', minWidth: '200px' }}>
                <div
                  onClick={() => setActivePage('citizens')}
                  style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center', borderLeft: '5px solid #4F46E5', cursor: 'pointer', transition: 'transform 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <h4 style={{ margin: '0 0 10px 0', color: '#64748b' }}>Total Citizens</h4>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>{totalCitizens}</p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '10px 0 0 0' }}>👁️ Click to view</p>
                </div>
                <div
                  onClick={() => setActivePage('view-complaints')}
                  style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center', borderLeft: '5px solid #10b981', cursor: 'pointer', transition: 'transform 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <h4 style={{ margin: '0 0 10px 0', color: '#64748b' }}>Total Complaints</h4>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>{totalComplaints}</p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '10px 0 0 0' }}>👁️ Click to view</p>
                </div>
                <div
                  onClick={() => setActivePage('officers-view')}
                  style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center', borderLeft: '5px solid #f59e0b', cursor: 'pointer', transition: 'transform 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <h4 style={{ margin: '0 0 10px 0', color: '#64748b' }}>Total Officers</h4>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>{totalOfficers}</p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '10px 0 0 0' }}>👁️ Click to view</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePage === "citizens" && (
          <div className="users-section">
            <div className="section-header">
              <h3>👥 All Citizens</h3>
              <button onClick={() => setActivePage('dashboard')} style={{ padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back</button>
            </div>
            {citizens.length === 0 ? (
              <p className="no-data">No citizens found</p>
            ) : (
              <div className="complaints-table-container">
                <table className="complaints-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citizens.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id.substring(0, 8)}...</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td><span className="status-badge citizen">{user.role}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activePage === "officers-view" && (
          <div className="users-section">
            <div className="section-header">
              <h3>👮 All Officers</h3>
              <button onClick={() => setActivePage('dashboard')} style={{ padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back</button>
            </div>
            {officers.length === 0 ? (
              <p className="no-data">No officers found</p>
            ) : (
              <div className="complaints-table-container">
                <table className="complaints-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officers.map((officer) => (
                      <tr key={officer.id}>
                        <td>{officer.id.substring(0, 8)}...</td>
                        <td>{officer.name}</td>
                        <td>{officer.email}</td>
                        <td><span className="status-badge officer">{officer.role}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activePage === "view-complaints" && (
          <div className="complaints-section">
            <div className="section-header">
              <h3>📋 All Complaints</h3>
              <button onClick={() => setActivePage('dashboard')} style={{ padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back</button>
            </div>
            {complaints.length === 0 ? (
              <p className="no-data">No complaints found</p>
            ) : (
              <div className="complaints-table-container">
                <table className="complaints-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Subcategory</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint) => (
                      <tr key={complaint.id}>
                        <td>{complaint.id.substring(0, 8)}...</td>
                        <td className="title-cell">{complaint.title}</td>
                        <td><span className="category-badge">{complaint.category}</span></td>
                        <td>{complaint.subcategory || '-'}</td>
                        <td>{complaint.location}</td>
                        <td><span className={`status-badge ${complaint.status.toLowerCase().replace(' ', '-')}`}>{complaint.status}</span></td>
                        <td><span className={`priority-badge ${complaint.priority.toLowerCase()}`}>{complaint.priority}</span></td>
                        <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activePage === "complaints" && (
          <div className="complaints-section">
            <div className="section-header">
              <h3>📋 Assign Work to Officers</h3>
              <div className="filters">
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="filter-select">
                  <option value="">All Categories</option>
                  <option value="ROADS_TRANSPORT">Roads & Transport</option>
                  <option value="STREET_LIGHTS_ELECTRICAL">Street Lights & Electrical</option>
                  <option value="WATER_SUPPLY">Water Supply</option>
                  <option value="WASTE_MANAGEMENT">Waste Management / Garbage</option>
                  <option value="DRAINAGE_SEWAGE">Drainage & Sewage</option>
                  <option value="PUBLIC_HEALTH_SANITATION">Public Health & Sanitation</option>
                  <option value="BUILDING_PROPERTY">Building & Property</option>
                  <option value="ENVIRONMENT_POLLUTION">Environment & Pollution</option>
                  <option value="CITIZEN_SERVICES">Citizen Services</option>
                  <option value="SAFETY_SECURITY">Safety & Security</option>
                  <option value="PUBLIC_INFRASTRUCTURE">Public Infrastructure</option>
                  <option value="GAS_FIRE_SERVICES">Gas & Fire Services</option>
                  <option value="DIGITAL_ONLINE_SERVICES">Digital & Online Services</option>
                  <option value="REVENUE_TAXATION">Revenue & Taxation</option>
                  <option value="SMART_CITY_INFRASTRUCTURE">Smart City Infrastructure</option>
                  <option value="PUBLIC_WORKS">Public Works</option>
                  <option value="TRANSPORT_MOBILITY">Transport / Mobility</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button onClick={fetchComplaints} className="refresh-btn">🔄 Refresh</button>
              </div>
            </div>
            {loading ? (
              <p className="loading-text">Loading...</p>
            ) : filteredComplaints.length === 0 ? (
              <p className="no-data">No complaints found</p>
            ) : (
              <div className="complaints-grid">
                {filteredComplaints.map((complaint) => {
                  const assignedOfficer = officers.find(o => o.id === complaint.officerId);
                  return (
                    <div key={complaint.id} className="complaint-card">
                      <div className="card-header">
                        <div className="card-title-section">
                          <h4 className="card-title">{complaint.title}</h4>
                          <span className="card-id">ID: {complaint.id.substring(0, 8)}...</span>
                        </div>
                        <div className="card-badges">
                          <span className={`status-badge ${complaint.status.toLowerCase().replace(' ', '-')}`}>
                            {complaint.status}
                          </span>
                          <span className={`priority-badge ${complaint.priority.toLowerCase()}`}>
                            {complaint.priority}
                          </span>
                        </div>
                      </div>

                      <div className="card-body">
                        <div className="card-info-row">
                          <span className="info-label">📂 Category:</span>
                          <span className="category-badge">{complaint.category}</span>
                        </div>

                        {complaint.subcategory && (
                          <div className="card-info-row">
                            <span className="info-label">🏷️ Subcategory:</span>
                            <span className="info-value">{complaint.subcategory}</span>
                          </div>
                        )}

                        <div className="card-info-row">
                          <span className="info-label">📍 Location:</span>
                          <span className="info-value">{complaint.location}</span>
                        </div>

                        <div className="card-info-row">
                          <span className="info-label">📅 Submitted:</span>
                          <span className="info-value">{new Date(complaint.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        </div>

                        {complaint.description && (
                          <div className="card-description">
                            <span className="info-label">📝 Description:</span>
                            <p className="description-text">{complaint.description}</p>
                          </div>
                        )}

                        {assignedOfficer && (
                          <div className="assigned-officer-info">
                            <span className="info-label">👮 Assigned Officer:</span>
                            <div className="officer-details">
                              <span className="officer-name">{assignedOfficer.name}</span>
                              <span className="officer-email">{assignedOfficer.email}</span>
                            </div>
                          </div>
                        )}

                        {complaint.rating && (
                          <div className="card-info-row">
                            <span className="info-label">⭐ Rating:</span>
                            <span style={{ color: '#f59e0b', fontSize: '16px' }}>
                              {"★".repeat(complaint.rating)}
                              <span style={{ color: '#e5e7eb' }}>{"★".repeat(5 - complaint.rating)}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="card-actions">
                        <button onClick={() => openAssignModal(complaint)} className="card-action-btn assign-btn" title="Assign Officer">
                          <span className="btn-icon">👤</span>
                          <span className="btn-text">Assign</span>
                        </button>
                        <button onClick={() => openPriorityModal(complaint)} className="card-action-btn priority-btn" title="Set Priority">
                          <span className="btn-icon">⚡</span>
                          <span className="btn-text">Priority</span>
                        </button>
                        <button onClick={() => openStatusModal(complaint)} className="card-action-btn status-btn" title="Update Status">
                          <span className="btn-icon">📊</span>
                          <span className="btn-text">Status</span>
                        </button>
                        {complaint.imageUrl && (
                          <button onClick={() => openImageModal(complaint.imageUrl)} className="card-action-btn image-btn" title="View Image">
                            <span className="btn-icon">🖼️</span>
                            <span className="btn-text">Image</span>
                          </button>
                        )}
                        <button onClick={() => openCommentsModal(complaint)} className="card-action-btn comments-btn" title="View Comments">
                          <span className="btn-icon">💬</span>
                          <span className="btn-text">Comments</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activePage === "announcements" && (
          <div className="announcements-section">
            <h3>📢 City Announcements</h3>
            <div className="announcement-form" style={{ background: 'white', padding: '20px', borderRadius: '10px', marginBottom: '30px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
              <h4>Post New Announcement</h4>
              <form onSubmit={handleCreateAnnouncement}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Title:</label>
                  <input type="text" value={announcementTitle} onChange={(e) => setAnnouncementTitle(e.target.value)} placeholder="e.g., Water Supply Maintenance" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Content:</label>
                  <textarea value={announcementContent} onChange={(e) => setAnnouncementContent(e.target.value)} placeholder="Announcement details..." rows="4" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Type:</label>
                  <select value={announcementType} onChange={(e) => setAnnouncementType(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                    <option value="Info">Info</option>
                    <option value="Alert">Alert</option>
                    <option value="Event">Event</option>
                  </select>
                </div>
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Post Announcement</button>
              </form>
            </div>
            <div className="announcements-list">
              <h4>Recent Announcements</h4>
              {announcements.length === 0 ? (
                <p>No announcements yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: '15px' }}>
                  {announcements.map((announcement) => (
                    <div key={announcement.id} style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', borderLeft: `4px solid ${announcement.type === 'Alert' ? '#ef4444' : announcement.type === 'Event' ? '#10b981' : '#3b82f6'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', background: announcement.type === 'Alert' ? '#fee2e2' : announcement.type === 'Event' ? '#d1fae5' : '#dbeafe', color: announcement.type === 'Alert' ? '#991b1b' : announcement.type === 'Event' ? '#065f46' : '#1e40af' }}>{announcement.type}</span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h5 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>{announcement.title}</h5>
                          <p style={{ margin: 0, color: '#475569', lineHeight: '1.6' }}>{announcement.content}</p>
                        </div>
                        <button onClick={() => handleDeleteAnnouncement(announcement.id)} style={{ padding: '6px 12px', backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
        }
      </div >

      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Assign Complaint</h3>
            <p className="modal-subtitle">Complaint: {selectedComplaint?.title}</p>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Select Officer</label>
            <select value={selectedOfficer} onChange={(e) => setSelectedOfficer(e.target.value)} className="modal-select">
              <option value="">Select an officer</option>
              {officers.map((officer) => (
                <option key={officer.id} value={officer.id}>{officer.name} - {officer.email}</option>
              ))}
            </select>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Set Priority (Optional)</label>
            <select value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)} className="modal-select">
              <option value="">Select priority</option>
              <option value="Low">Low</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            <div className="modal-actions">
              <button onClick={handleAssignComplaint} className="btn-primary">Assign</button>
              <button onClick={() => setShowAssignModal(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {
        showPriorityModal && (
          <div className="modal-overlay" onClick={() => setShowPriorityModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Set Priority</h3>
              <p className="modal-subtitle">Complaint: {selectedComplaint?.title}</p>
              <select value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)} className="modal-select">
                <option value="">Select priority</option>
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              <div className="modal-actions">
                <button onClick={handleUpdatePriority} className="btn-primary">Update</button>
                <button onClick={() => setShowPriorityModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )
      }

      {
        showStatusModal && (
          <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Update Status</h3>
              <p className="modal-subtitle">Complaint: {selectedComplaint?.title}</p>
              <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="modal-select">
                <option value="">Select status</option>
                <option value="Pending">Pending</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <div className="modal-actions">
                <button onClick={handleUpdateStatus} className="btn-primary">Update</button>
                <button onClick={() => setShowStatusModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )
      }

      {
        showResolutionModal && (
          <div className="modal-overlay" onClick={() => setShowResolutionModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Add Resolution</h3>
              <p className="modal-subtitle">Complaint: {selectedComplaint?.title}</p>
              <textarea value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} placeholder="Enter resolution details..." className="modal-textarea" rows="5" />
              <div className="modal-actions">
                <button onClick={handleAddResolution} className="btn-primary">Add Resolution</button>
                <button onClick={() => setShowResolutionModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )
      }

      {/* Comments Modal */}
      {
        showCommentsModal && (
          <div className="modal-overlay" onClick={() => setShowCommentsModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>💬 Comments</h3>
              <p className="modal-subtitle">Complaint: {selectedComplaintForComments?.title}</p>

              <div className="comments-list" style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '15px', border: '1px solid #e2e8f0', padding: '10px', borderRadius: '6px' }}>
                {comments.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center' }}>No comments yet.</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', color: comment.userRole === 'admin' || comment.userRole === 'officer' ? '#4F46E5' : '#1e293b' }}>
                          {comment.userName} ({comment.userRole})
                        </span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p style={{ margin: 0, color: '#334155' }}>{comment.content}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="add-comment">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  rows="3"
                  style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
                <button onClick={handleAddComment} className="btn-primary" style={{ width: '100%' }}>Post Comment</button>
              </div>

              <button onClick={() => setShowCommentsModal(false)} className="close-modal-btn" style={{ marginTop: '10px' }}>
                Close
              </button>
            </div>
          </div>
        )
      }

      {
        showImageModal && (
          <div className="modal-overlay" onClick={() => setShowImageModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Complaint Image</h3>
              <img src={`http://localhost:8080/uploads/${viewingImage}`} alt="Complaint" style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain', display: 'block', margin: '0 auto 20px' }} />
              <div className="modal-actions">
                <button onClick={() => setShowImageModal(false)} className="btn-secondary">Close</button>
              </div>
            </div>
          </div>
        )
      }
      {/* Profile Modal */}
      {
        showProfileModal && (
          <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>👤 Edit Profile</h3>
              <form onSubmit={handleUpdateProfile}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Name:</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />

                <label style={{ display: 'block', marginBottom: '5px' }}>Phone Number:</label>
                <input
                  type="text"
                  value={profileData.phoneNumber}
                  onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                  style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />

                <label style={{ display: 'block', marginBottom: '5px' }}>New Password (leave blank to keep current):</label>
                <input
                  type="password"
                  value={profileData.password}
                  onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                  style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />

                <label style={{ display: 'block', marginBottom: '5px' }}>Confirm New Password:</label>
                <input
                  type="password"
                  value={profileData.confirmPassword}
                  onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
                  style={{ width: '100%', padding: '8px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />

                <div className="modal-actions">
                  <button type="submit" className="btn-primary">Save Changes</button>
                  <button type="button" onClick={() => setShowProfileModal(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default AdminDashboard;

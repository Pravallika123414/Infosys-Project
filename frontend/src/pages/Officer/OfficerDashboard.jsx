import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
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
  ResponsiveContainer
} from "recharts";
import './OfficerDashboard.css';

const OfficerDashboard = () => {
  const [activePage, setActivePage] = useState('dashboard');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [proofImage, setProofImage] = useState(null);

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

  // Chart Data
  const [complaintsByStatus, setComplaintsByStatus] = useState([]);
  const [complaintsByCategory, setComplaintsByCategory] = useState([]);

  // Analytics Data
  const [zoneData, setZoneData] = useState([]);
  const [slaData, setSlaData] = useState([]);
  const [redZones, setRedZones] = useState([]);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user || user.role !== 'officer') {
      navigate('/login');
      return;
    }
    fetchAssignedComplaints();
    fetchChartData();
    fetchAnalyticsData();
  }, []);

  const fetchAssignedComplaints = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/complaints/officer/${user.id}`);
      setComplaints(response.data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChartData = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/complaints/officer/${user.id}`);
      const myComplaints = response.data;

      // Process Status Counts
      const statusCounts = {};
      myComplaints.forEach(c => {
        statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
      });
      const statusData = Object.keys(statusCounts).map(key => ({ status: key, count: statusCounts[key] }));
      setComplaintsByStatus(statusData);

      // Process Category Counts
      const categoryCounts = {};
      myComplaints.forEach(c => {
        categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
      });
      const categoryData = Object.keys(categoryCounts).map(key => ({ category: key, count: categoryCounts[key] }));
      setComplaintsByCategory(categoryData);

    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      const [zoneRes, slaRes, redZoneRes] = await Promise.all([
        axios.get('http://localhost:8080/api/complaints/zone-count'),
        axios.get('http://localhost:8080/api/complaints/sla-performance'),
        axios.get('http://localhost:8080/api/complaints/red-zones')
      ]);
      setZoneData(zoneRes.data);
      setSlaData(slaRes.data);
      setRedZones(redZoneRes.data);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    const formData = new FormData();
    formData.append('status', newStatus);

    try {
      await axios.post(`http://localhost:8080/api/complaints/${id}/update`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      fetchAssignedComplaints();
      fetchChartData(); // Refresh charts
      alert(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    }
  };

  const handleResolveClick = (complaint) => {
    setSelectedComplaint(complaint);
    setShowResolveModal(true);
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('status', 'Resolved');
    formData.append('resolutionNote', resolutionNote);
    if (proofImage) {
      formData.append('proofImage', proofImage);
    }

    try {
      await axios.post(`http://localhost:8080/api/complaints/${selectedComplaint.id}/update`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      alert("Complaint resolved successfully!");
      setShowResolveModal(false);
      setResolutionNote("");
      setProofImage(null);
      fetchAssignedComplaints();
      fetchChartData(); // Refresh charts
    } catch (error) {
      console.error("Error resolving complaint:", error);
      alert("Failed to resolve complaint");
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
        userId: user ? user.id : "officer",
        userName: user ? user.name : "Officer",
        userRole: "officer",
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Filter complaints with feedback
  const complaintsWithFeedback = complaints.filter(c => c.rating > 0);

  return (
    <div className="officer-dashboard">
      <nav className="navbar">
        <div className="nav-left">
          <h2 onClick={() => setActivePage('dashboard')} style={{ cursor: 'pointer' }}>Officer Dashboard</h2>
        </div>
        <div className="nav-right" style={{ display: 'flex', alignItems: 'center' }}>
          <button onClick={() => setActivePage('dashboard')} className="nav-btn">
            <span>📊</span> Dashboard
          </button>
          <button onClick={() => setActivePage('analytics')} className="nav-btn">
            <span>📈</span> Analytics
          </button>
          <button onClick={() => setActivePage('complaints')} className="nav-btn">
            <span>📋</span> Check Work
            {complaints.length > 0 && (
              <span className="badge-count">
                {complaints.length}
              </span>
            )}
          </button>
          <button onClick={() => setActivePage('feedback')} className="nav-btn">
            <span>⭐</span> Feedback
          </button>
          <div className="user-info">
            <span>Welcome, {user?.fullName}</span>
            <button
              className="profile-btn"
              onClick={openProfileModal}
              style={{ marginLeft: '10px', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', color: 'white', cursor: 'pointer' }}
            >
              👤 Profile
            </button>
            <button onClick={handleLogout} className="logout-btn" style={{ marginLeft: '10px', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>Logout</button>
          </div>
        </div>
      </nav>

      <div className="content">
        {activePage === 'dashboard' && (
          <div className="dashboard-view">
            <h3>📊 Overview</h3>

            <div className="charts-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
              <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h4>My Complaints by Status</h4>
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

              <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h4>My Complaints by Category</h4>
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
                        <Cell key={index} fill={["#0088FE", "#00C49F", "#FFBB28", "#FF8042"][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="feedback-section" style={{ background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', marginTop: '30px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>📢 Citizen Feedback Summary</h3>
              <p style={{ margin: 0, color: '#64748b' }}>
                You have received feedback on <strong>{complaintsWithFeedback.length}</strong> resolved complaints.
              </p>
            </div>
          </div>
        )}

        {activePage === 'analytics' && (
          <div className="analytics-view">
            <h3>📈 Analytics & Reports</h3>
            <button onClick={() => setActivePage('dashboard')} style={{ marginBottom: '20px', padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back to Dashboard</button>

            <div className="charts-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
              <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h4>Complaint Distribution by Zone</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={zoneData}>
                    <XAxis dataKey="zone" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#8884d8" name="Complaints" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card" style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h4>SLA Performance (Avg Hours to Resolve)</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={slaData}>
                    <XAxis dataKey="priority" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgResolutionTimeHours" fill="#82ca9d" name="Avg Hours" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="red-zones-section" style={{ background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#dc2626' }}>🚨 Red Zones (High Complaint Areas)</h3>
              {redZones.length === 0 ? (
                <p>No data available.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' }}>
                  {redZones.map((zone, index) => (
                    <div key={index} style={{ padding: '15px', border: '1px solid #fee2e2', background: '#fef2f2', borderRadius: '8px' }}>
                      <h4 style={{ margin: '0 0 5px 0', color: '#991b1b' }}>{zone.zone}</h4>
                      <p style={{ margin: 0, color: '#b91c1c', fontWeight: 'bold' }}>{zone.count} Complaints</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activePage === 'feedback' && (
          <div className="feedback-view">
            <h3>📢 Citizen Feedback</h3>
            <button onClick={() => setActivePage('dashboard')} style={{ marginBottom: '20px', padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back to Dashboard</button>

            {complaintsWithFeedback.length === 0 ? (
              <p>No feedback received yet.</p>
            ) : (
              <div className="feedback-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {complaintsWithFeedback.map(c => (
                  <div key={c.id} className="feedback-card" style={{ background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', borderLeft: c.rating <= 3 ? '4px solid #ef4444' : '4px solid #10b981' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 'bold', color: '#1e293b' }}>{c.title}</span>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{new Date(c.updatedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="rating-display" style={{ marginBottom: '15px' }}>
                      <div style={{ fontSize: '24px', color: '#f59e0b', marginBottom: '5px' }}>
                        {"★".repeat(c.rating)}
                        <span style={{ color: '#e2e8f0' }}>{"★".repeat(5 - c.rating)}</span>
                      </div>
                      <p style={{ margin: '0', fontStyle: 'italic', color: '#475569', background: '#f8fafc', padding: '10px', borderRadius: '6px' }}>
                        "{c.feedbackComment || "No comment provided."}"
                      </p>
                    </div>

                    {c.rating <= 3 && (
                      <div className="low-rating-action" style={{ marginTop: '15px', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                        <p style={{ fontSize: '13px', color: '#ef4444', marginBottom: '10px', fontWeight: '500' }}>
                          ⚠️ Low Rating received. Please review.
                        </p>
                        <button
                          onClick={() => handleStatusUpdate(c.id, 'In Progress')}
                          className="btn-revisit"
                          style={{ width: '100%', padding: '8px', backgroundColor: '#fff', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', transition: '0.2s' }}
                          onMouseOver={(e) => { e.target.style.background = '#ef4444'; e.target.style.color = 'white'; }}
                          onMouseOut={(e) => { e.target.style.background = 'white'; e.target.style.color = '#ef4444'; }}
                        >
                          🔄 Revisit Issue
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activePage === 'complaints' && (
          <div className="complaints-view">
            <h3>Check Work</h3>
            <button onClick={() => setActivePage('dashboard')} style={{ marginBottom: '20px', padding: '8px 16px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px' }}>← Back to Dashboard</button>

            {loading ? <p>Loading...</p> : complaints.length === 0 ? <p>No complaints assigned yet.</p> : (
              <table className="complaints-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c.id}>
                      <td>{c.id.substring(0, 8)}</td>
                      <td>{c.title}</td>
                      <td>{c.category}</td>
                      <td>
                        <span className={`priority-${c.priority?.toLowerCase()}`}>{c.priority}</span>
                      </td>
                      <td>
                        <span className={`status-${c.status?.toLowerCase().replace(' ', '-')}`}>
                          {c.status === 'Assigned' ? 'Officer Assigned' : c.status}
                        </span>
                      </td>
                      <td>
                        {c.rating ? (
                          <div title={c.feedbackComment || "No comment"}>
                            <span style={{ color: '#f59e0b' }}>
                              {"★".repeat(c.rating)}
                              <span style={{ color: '#ccc' }}>
                                {"★".repeat(5 - c.rating)}
                              </span>
                            </span>
                            {c.feedbackComment && (
                              <div style={{ fontSize: '11px', color: '#666', fontStyle: 'italic', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                "{c.feedbackComment}"
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#9ca3af', fontSize: '12px' }}>N/A</span>
                        )}
                      </td>
                      <td>
                        {c.status === 'Assigned' && (
                          <button onClick={() => handleStatusUpdate(c.id, 'In Progress')} className="btn-progress">
                            Mark In Progress
                          </button>
                        )}
                        {c.status === 'In Progress' && (
                          <button onClick={() => handleResolveClick(c)} className="btn-resolve">
                            Resolve
                          </button>
                        )}
                        {c.status === 'Resolved' && <span className="resolved-text">✅ Resolved</span>}
                        <button onClick={() => openCommentsModal(c)} className="btn-comments" style={{ marginLeft: '5px', padding: '5px 10px', cursor: 'pointer', border: '1px solid #cbd5e1', borderRadius: '4px', background: 'white' }}>💬</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {showResolveModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Resolve Complaint</h3>
            <p>Complaint: {selectedComplaint?.title}</p>
            <form onSubmit={handleResolveSubmit}>
              <label>Resolution Note:</label>
              <textarea
                placeholder="Enter details about the resolution..."
                value={resolutionNote}
                onChange={e => setResolutionNote(e.target.value)}
                required
                rows="4"
              />
              <label>Proof Image (Optional):</label>
              <input
                type="file"
                onChange={e => setProofImage(e.target.files[0])}
                accept="image/*"
              />
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Submit Resolution</button>
                <button type="button" onClick={() => setShowResolveModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {showCommentsModal && (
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
      )}

      {/* Profile Modal */}
      {showProfileModal && (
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
      )}
    </div>
  );
};

export default OfficerDashboard;
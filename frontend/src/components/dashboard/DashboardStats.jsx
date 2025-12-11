import React, { useState, useEffect } from 'react';
import './DashboardStats.css';

const DashboardStats = ({ onViewComplaints }) => {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
    recentComplaints: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Mock data - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockComplaints = [
        {
          id: '1',
          title: 'Pothole on Main Road',
          description: 'Large pothole causing traffic issues',
          status: 'PENDING',
          category: 'Road Maintenance',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Garbage Not Collected',
          description: 'Garbage accumulation for 4 days',
          status: 'IN_PROGRESS',
          category: 'Sanitation & Garbage',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      const pendingCount = mockComplaints.filter(c => c.status === 'PENDING').length;
      const inProgressCount = mockComplaints.filter(c => c.status === 'IN_PROGRESS').length;
      const resolvedCount = mockComplaints.filter(c => c.status === 'RESOLVED').length;
      
      setStats({
        totalComplaints: mockComplaints.length,
        pendingCount,
        inProgressCount,
        resolvedCount,
        recentComplaints: mockComplaints.slice(0, 3)
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return '#f39c12';
      case 'IN_PROGRESS': return '#3498db';
      case 'RESOLVED': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-stats">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <h3>{stats.totalComplaints}</h3>
            <p>Total Complaints</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats.pendingCount}</h3>
            <p>Pending</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-info">
            <h3>{stats.inProgressCount}</h3>
            <p>In Progress</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.resolvedCount}</h3>
            <p>Resolved</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button 
            className="action-btn primary" 
            onClick={() => window.location.hash = 'submit-complaint'}
          >
            📝 Submit New Complaint
          </button>
          <button 
            className="action-btn secondary" 
            onClick={onViewComplaints}
          >
            📋 View All Complaints
          </button>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="recent-complaints">
        <h2>Recent Complaints</h2>
        {stats.recentComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>No complaints submitted yet.</p>
            <button 
              className="action-btn primary" 
              onClick={() => window.location.hash = 'submit-complaint'}
            >
              Submit Your First Complaint
            </button>
          </div>
        ) : (
          <div className="complaints-list">
            {stats.recentComplaints.map(complaint => (
              <div key={complaint.id} className="complaint-item">
                <div className="complaint-header">
                  <h4>{complaint.title}</h4>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(complaint.status) }}
                  >
                    {complaint.status}
                  </span>
                </div>
                <p className="complaint-desc">{complaint.description}</p>
                <div className="complaint-meta">
                  <span>Category: {complaint.category}</span>
                  <span>Date: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardStats;
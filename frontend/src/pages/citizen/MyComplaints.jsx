import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import './MyComplaints.css';

const MyComplaints = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  // Fetch complaints from API
  useEffect(() => {
    fetchMyComplaints();
  }, []);

  // Handle new complaint and success message
  useEffect(() => {
    if (location.state?.showSuccess) {
      setShowSuccess(true);
      // Clear the state after showing message
      const clearState = setTimeout(() => {
        navigate(location.pathname, { replace: true, state: {} });
        setShowSuccess(false);
      }, 5000);

      return () => clearTimeout(clearState);
    }
  }, [location.state, navigate, location.pathname]);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.id) {
        console.error("User not found in local storage");
        setError("Please login to view complaints");
        setLoading(false);
        return;
      }

      const response = await axios.get(`http://localhost:8080/api/complaints/user/${user.id}`);

      const sortedComplaints = response.data.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      setComplaints(sortedComplaints);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      setError('Failed to load complaints. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Function to delete a complaint
  const deleteComplaint = async (complaintId) => {
    if (window.confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:8080/api/complaints/${complaintId}`);
        // Remove from local state
        const updatedComplaints = complaints.filter(c => c.id !== complaintId);
        setComplaints(updatedComplaints);
        alert('✅ Complaint deleted successfully!');
      } catch (error) {
        console.error('Error deleting complaint:', error);
        alert('❌ Failed to delete complaint. Please try again.');
      }
    }
  };

  // Function to navigate to submit complaint page
  const goToSubmitComplaint = () => {
    navigate('/citizen/dashboard', { state: { activeTab: 'submit-complaint' } });
  };

  // Function to submit feedback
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
      throw error;
    }
  };

  // Function to reopen complaint
  const handleReopenComplaint = async (complaintId) => {
    try {
      await axios.put(`http://localhost:8080/api/complaints/${complaintId}/reopen`);
      // Refresh complaints to show updated status
      fetchMyComplaints();
    } catch (error) {
      console.error('Error reopening complaint:', error);
      throw error;
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div className="page-header">
        <h1>My Complaints</h1>
        <p>Track the status of your submitted complaints</p>

        {/* Success message */}
        {showSuccess && (
          <div className="success-message">
            ✅ Your complaint has been submitted successfully! It is now under review.
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchMyComplaints} className="retry-btn">
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="complaints-container">
          {complaints.length === 0 ? (
            <div className="no-complaints">
              <div className="no-data-icon">📋</div>
              <h3>No complaints found</h3>
              <p>You haven't submitted any complaints yet. Start by submitting your first complaint!</p>
              <button
                onClick={goToSubmitComplaint}
                className="submit-first-btn"
              >
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <>
              <div className="complaints-header">
                <h3>All Your Complaints ({complaints.length})</h3>
                <div className="header-actions">
                  <button
                    onClick={fetchMyComplaints}
                    className="refresh-btn"
                    title="Refresh complaints"
                  >
                    🔄 Refresh
                  </button>
                  <button
                    onClick={goToSubmitComplaint}
                    className="new-complaint-btn"
                  >
                    + New Complaint
                  </button>
                </div>
              </div>

              <div className="complaints-grid">
                {complaints.map(complaint => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    onDelete={deleteComplaint}
                    onFeedbackSubmit={handleFeedbackSubmit}
                    onReopenComplaint={handleReopenComplaint}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;


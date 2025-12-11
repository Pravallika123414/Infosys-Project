import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import './MyComplaints.css';
import './ResolvedComplaints.css';

const ResolvedComplaints = () => {
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResolvedComplaints();
    }, []);

    const fetchResolvedComplaints = async () => {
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

            // Filter only resolved complaints
            const resolvedComplaints = response.data
                .filter(complaint => complaint.status === 'Resolved')
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setComplaints(resolvedComplaints);
        } catch (error) {
            console.error('Error fetching resolved complaints:', error);
            setError('Failed to load resolved complaints. Please try again.');
        } finally {
            setLoading(false);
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
            fetchResolvedComplaints();
        } catch (error) {
            console.error('Error submitting feedback:', error);
            throw error;
        }
    };

    const handleReopenComplaint = async (complaintId) => {
        try {
            await axios.post(`http://localhost:8080/api/complaints/${complaintId}/reopen`);
            fetchResolvedComplaints();
        } catch (error) {
            console.error('Error reopening complaint:', error);
            throw error;
        }
    };

    const goToDashboard = () => {
        navigate('/citizen/dashboard');
    };

    return (
        <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
            <div className="page-header">
                <h1>✅ Resolved Complaints</h1>
                <p>View all your complaints that have been successfully resolved</p>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={fetchResolvedComplaints} className="retry-btn">
                        Try Again
                    </button>
                </div>
            )}

            {loading ? (
                <LoadingSpinner />
            ) : (
                <div className="complaints-container">
                    {complaints.length === 0 ? (
                        <div className="no-complaints">
                            <div className="no-data-icon">✅</div>
                            <h3>No resolved complaints yet</h3>
                            <p>You don't have any resolved complaints at the moment.</p>
                            <button
                                onClick={goToDashboard}
                                className="submit-first-btn"
                            >
                                Go to Dashboard
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="complaints-header">
                                <h3>Resolved Complaints ({complaints.length})</h3>
                                <div className="header-actions">
                                    <button
                                        onClick={fetchResolvedComplaints}
                                        className="refresh-btn"
                                        title="Refresh complaints"
                                    >
                                        🔄 Refresh
                                    </button>
                                    <button
                                        onClick={goToDashboard}
                                        className="new-complaint-btn"
                                    >
                                        ← Back to Dashboard
                                    </button>
                                </div>
                            </div>

                            <div className="complaints-grid">
                                {complaints.map(complaint => (
                                    <ComplaintCard
                                        key={complaint.id}
                                        complaint={complaint}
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

export default ResolvedComplaints;

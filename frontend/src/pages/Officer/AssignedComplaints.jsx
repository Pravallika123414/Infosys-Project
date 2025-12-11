import React, { useState, useEffect } from 'react';
import Header from '../../components/common/Header';
import Sidebar from '../../components/common/Sidebar';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AssignedComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setComplaints([]); // Empty for demo
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="dashboard-layout">
      <Header />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <h1>Assigned Complaints</h1>
            <p>Complaints assigned to you for resolution</p>
          </div>
          
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="complaints-grid">
              {complaints.map(complaint => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
              {complaints.length === 0 && (
                <p className="no-data">No complaints assigned to you yet.</p>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AssignedComplaints;
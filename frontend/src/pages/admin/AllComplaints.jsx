import React, { useState, useEffect } from 'react';
import Header from '../../components/common/Header';
import Sidebar from '../../components/common/Sidebar';
import ComplaintList from '../../components/complaints/ComplaintList';
import LoadingSpinner from '../../components/common/LoadingSpinner';
//import ComplaintCard from '../../complaints/ComplaintCard';

const AllComplaints = () => {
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
            <h1>All Complaints</h1>
            <p>Manage complaints from all citizens</p>
          </div>
          
          {loading ? (
            <LoadingSpinner />
          ) : (
            <ComplaintList complaints={complaints} />
          )}
        </main>
      </div>
    </div>
  );
};

export default AllComplaints;
import React from 'react';
import Header from '../../components/common/Header';
import Sidebar from '../../components/common/Sidebar';

const OfficerDashboard = () => {
  return (
    <div className="dashboard-layout">
      <Header />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <h1>Officer Dashboard</h1>
            <p>Manage assigned complaints</p>
          </div>
          <p>Welcome to the Officer Dashboard</p>
        </main>
      </div>
    </div>
  );
};

export default OfficerDashboard;
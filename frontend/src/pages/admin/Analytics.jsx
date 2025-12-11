import React from 'react';
import Header from '../../components/common/Header';
import Sidebar from '../../components/common/Sidebar';
import StatsCards from '../../components/analytics/StatsCards';
import ComplaintChart from '../../components/analytics/ComplaintChart';

const Analytics = () => {
  return (
    <div className="dashboard-layout">
      <Header />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <h1>Analytics</h1>
            <p>Complaint statistics and insights</p>
          </div>
          <StatsCards />
          <ComplaintChart />
        </main>
      </div>
    </div>
  );
};

export default Analytics;
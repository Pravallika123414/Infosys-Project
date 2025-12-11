import React from 'react';

const StatsCards = () => {
  return (
    <div className="stats-cards">
      <div className="stat-card">
        <h3>Total Complaints</h3>
        <div className="stat-number">0</div>
      </div>
      <div className="stat-card">
        <h3>Pending</h3>
        <div className="stat-number pending">0</div>
      </div>
      <div className="stat-card">
        <h3>In Progress</h3>
        <div className="stat-number in-progress">0</div>
      </div>
      <div className="stat-card">
        <h3>Resolved</h3>
        <div className="stat-number resolved">0</div>
      </div>
    </div>
  );
};

export default StatsCards;
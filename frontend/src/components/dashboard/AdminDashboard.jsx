import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import AllComplaints from './AllComplaints';
import Analytics from './Analytics';
import '../styles/Dashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('complaints');
  const { user, logout } = useAuth();

  const adminMenuItems = [
    { id: 'complaints', label: 'All Complaints', icon: '📋' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
    { id: 'users', label: 'User Management', icon: '👥' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'complaints':
        return <AllComplaints />;
      case 'analytics':
        return <Analytics />;
      case 'users':
        return (
          <div className="dashboard-content">
            <h2>User Management</h2>
            <p>User management feature coming soon...</p>
          </div>
        );
      default:
        return <AllComplaints />;
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar 
        menuItems={adminMenuItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onLogout={logout}
      />
      
      <div className="dashboard-main">
        <Header 
          title="Admin Dashboard"
          user={user}
          onLogout={logout}
        />
        
        <main className="dashboard-content-wrapper">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
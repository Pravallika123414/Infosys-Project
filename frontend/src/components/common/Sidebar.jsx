import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const citizenMenu = [
    { path: '/citizen/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/citizen/complaints', label: 'My Complaints', icon: '📝' },
      { path: '/components/analytics', label: 'Analytics', icon: '📈' }
  ];

  const adminMenu = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/complaints', label: 'All Complaints', icon: '📋' }
    //{ path: '/admin/analytics/ComplaitChart', label: 'Analytics', icon: '📈' }
  ];

  const officerMenu = [
    { path: '/officer/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/officer/complaints', label: 'Assigned Complaints', icon: '📝' }
  ];

  const menuItems = user?.role === 'admin' ? adminMenu : 
                   user?.role === 'officer' ? officerMenu : citizenMenu;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
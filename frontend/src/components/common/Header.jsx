import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo">CivicPulse</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <span className="role-badge">{user?.role}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>
    </header>
  );
};

export default Header;
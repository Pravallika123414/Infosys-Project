import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ComplaintProvider } from './contexts/ComplaintContext';
import PrivateRoute from './utils/PrivateRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import MyComplaints from './pages/citizen/MyComplaints';
import ResolvedComplaints from './pages/citizen/ResolvedComplaints';
import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaints from './pages/admin/AllComplaints';
import Analytics from './pages/admin/Analytics';
import OfficerDashboard from './pages/Officer/OfficerDashboard';
import AssignedComplaints from './pages/Officer/AssignedComplaints';
import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/login" />} />

              {/* Citizen Routes */}
              <Route path="/citizen/dashboard" element={
                <PrivateRoute allowedRoles={['citizen']}>
                  <CitizenDashboard />
                </PrivateRoute>
              } />
              <Route path="/citizen/complaints" element={
                <PrivateRoute allowedRoles={['citizen']}>
                  <MyComplaints />
                </PrivateRoute>
              } />
              <Route path="/citizen/resolved-complaints" element={
                <PrivateRoute allowedRoles={['citizen']}>
                  <ResolvedComplaints />
                </PrivateRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              } />
              <Route path="/admin/complaints" element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AllComplaints />
                </PrivateRoute>
              } />
              <Route path="/admin/analytics" element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Analytics />
                </PrivateRoute>
              } />

              {/* Officer Routes */}
              <Route path="/officer/dashboard" element={
                <PrivateRoute allowedRoles={['officer']}>
                  <OfficerDashboard />
                </PrivateRoute>
              } />
              <Route path="/officer/complaints" element={
                <PrivateRoute allowedRoles={['officer']}>
                  <AssignedComplaints />
                </PrivateRoute>
              } />

              {/* Catch all route - redirect to login */}
              <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
          </div>
        </Router>
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
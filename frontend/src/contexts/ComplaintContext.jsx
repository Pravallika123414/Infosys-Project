import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import complaintService from '../services/complainService';

const ComplaintContext = createContext();

export const useComplaint = () => {
  const context = useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaint must be used within a ComplaintProvider');
  }
  return context;
};

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth();

  // Load complaints from MongoDB
  const loadComplaints = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      setError(null);
      const userComplaints = await complaintService.getMyComplaints();
      setComplaints(userComplaints);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadComplaints();
    }
  }, [isAuthenticated]);

  const addComplaint = async (complaintData) => {
    try {
      setError(null);
      
      const complaintRequest = {
        title: complaintData.title,
        description: complaintData.description,
        category: complaintData.category,
        location: complaintData.location,
        username: user?.name || 'Anonymous User', // Add username from auth context
        status: 'PENDING' // Default status
      };

      const newComplaint = await complaintService.createComplaint(complaintRequest);

      // If there's an image, upload it
      if (complaintData.image) {
        await complaintService.uploadFile(newComplaint.id, complaintData.image);
      }

      // Reload complaints to get the latest data with image URL
      await loadComplaints();
      
      return newComplaint;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteComplaint = async (complaintId) => {
    try {
      setError(null);
      await complaintService.deleteComplaint(complaintId);
      await loadComplaints(); // Reload complaints after deletion
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateComplaintStatus = async (complaintId, status) => {
    try {
      setError(null);
      await complaintService.updateComplaintStatus(complaintId, status);
      await loadComplaints(); // Reload complaints after update
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const refreshComplaints = () => {
    loadComplaints();
  };

  const value = {
    complaints,
    loading,
    error,
    addComplaint,
    deleteComplaint,
    updateComplaintStatus,
    refreshComplaints
  };

  return (
    <ComplaintContext.Provider value={value}>
      {children}
    </ComplaintContext.Provider>
  );
};
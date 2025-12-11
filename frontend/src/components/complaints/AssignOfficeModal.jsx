import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import { complaintService } from '../../services/complaintService';
import '../../styles/Complaints.css';

const AssignOfficeModal = ({ complaint, onClose, onSuccess }) => {
  const [officers, setOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOfficers();
  }, []);

  const loadOfficers = async () => {
    try {
      const data = await userService.getOfficers();
      setOfficers(data);
    } catch (error) {
      console.error('Error loading officers:', error);
    }
  };

  const handleAssign = async () => {
    if (!selectedOfficer) {
      alert('Please select an officer');
      return;
    }

    setLoading(true);
    try {
      await complaintService.assignComplaint(complaint.id, selectedOfficer, priority);
      onSuccess?.();
      onClose();
    } catch (error) {
      alert('Error assigning complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Assign Complaint to Officer</h3>
        <div className="form-group">
          <label>Select Officer:</label>
          <select 
            value={selectedOfficer} 
            onChange={(e) => setSelectedOfficer(e.target.value)}
          >
            <option value="">Select Officer</option>
            {officers.map(officer => (
              <option key={officer.id} value={officer.id}>
                {officer.name} - {officer.email}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Priority:</label>
          <select 
            value={priority} 
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="modal-actions">
          <button onClick={onClose} disabled={loading}>Cancel</button>
          <button onClick={handleAssign} disabled={loading}>
            {loading ? 'Assigning...' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignOfficeModal;
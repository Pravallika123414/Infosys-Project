import React from 'react';
import { getStatusColor } from '../../utils/helpers';
import '../../styles/Complaints.css';

const StatusChip = ({ status }) => {
  return (
    <span 
      className="status-chip"
      style={{ backgroundColor: getStatusColor(status) }}
    >
      {status}
    </span>
  );
};

export default StatusChip;
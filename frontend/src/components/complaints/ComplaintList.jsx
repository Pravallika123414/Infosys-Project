import React from 'react';
import ComplaintCard from './ComplaintCard';

const ComplaintList = ({ complaints }) => {
  return (
    <div className="complaints-grid">
      {complaints.map(complaint => (
        <ComplaintCard key={complaint.id} complaint={complaint} />
      ))}
    </div>
  );
};

export default ComplaintList;
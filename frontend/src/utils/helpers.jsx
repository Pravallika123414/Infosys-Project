export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'Pending': return '#f39c12';
    case 'In Progress': return '#3498db';
    case 'Resolved': return '#27ae60';
    default: return '#95a5a6';
  }
};

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'High': return '#e74c3c';
    case 'Medium': return '#f39c12';
    case 'Low': return '#27ae60';
    default: return '#95a5a6';
  }
};
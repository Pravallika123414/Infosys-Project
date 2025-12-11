import React, { useState } from 'react';
import './ComplaintCard.css';

const ComplaintCard = ({ complaint, onDelete, onFeedbackSubmit, onReopenComplaint }) => {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reopening, setReopening] = useState(false);

  const colors = {
    Pending: '#f39c12',
    'In Progress': '#3498db',
    Assigned: '#3498db',
    Resolved: '#27ae60'
  };
  const icons = {
    Pending: '⏳',
    'In Progress': '🔄',
    Assigned: '🔄',
    Resolved: '✅'
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      await onFeedbackSubmit(complaint.id, rating, feedbackComment);
      setShowFeedbackForm(false);
      setRating(0);
      setFeedbackComment('');
      alert('Feedback submitted successfully!');
    } catch (error) {
      alert('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReopenComplaint = async () => {
    if (!window.confirm('Are you sure you want to reopen this complaint? It will be reassigned to an officer.')) {
      return;
    }

    setReopening(true);
    try {
      await onReopenComplaint(complaint.id);
      alert('Complaint has been reopened and will be reassigned.');
    } catch (error) {
      alert('Failed to reopen complaint');
    } finally {
      setReopening(false);
    }
  };

  const isResolved = complaint.status === 'Resolved';
  const hasFeedback = complaint.rating && complaint.rating > 0;
  const isLowRating = hasFeedback && complaint.rating <= 2;

  return (
    <div className="complaint-card">
      <div className="card-header">
        <h3>{complaint.title}</h3>
        <span className="status" style={{ backgroundColor: colors[complaint.status] }}>
          {icons[complaint.status]} {complaint.status.replace('_', ' ')}
        </span>
      </div>
      <p>{complaint.description}</p>
      <p><strong>Location:</strong> {complaint.location}</p>
      <p><strong>Category:</strong> {complaint.category}</p>
      {complaint.subcategory && <p><strong>Subcategory:</strong> {complaint.subcategory}</p>}
      <p><strong>Date:</strong> {new Date(complaint.createdAt).toLocaleString()}</p>

      {complaint.imageUrl && (
        <img
          src={`http://localhost:8080/uploads/${complaint.imageUrl}`}
          alt="Complaint"
          className="complaint-img"
          onError={(e) => e.target.style.display = 'none'}
        />
      )}

      {/* Show officer's proof image for resolved complaints */}
      {complaint.proofImageUrl && (
        <div style={{ marginTop: '15px', padding: '10px', background: '#f0fdf4', borderRadius: '6px', border: '1px solid #86efac' }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: '600', color: '#166534', fontSize: '14px' }}>
            ✅ Resolution Proof (Uploaded by Officer):
          </p>
          <img
            src={`http://localhost:8080/uploads/${complaint.proofImageUrl}`}
            alt="Resolution Proof"
            style={{ width: '100%', borderRadius: '6px', border: '2px solid #86efac' }}
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
      )}

      {/* Show resolution note if available */}
      {complaint.resolutionNote && (
        <div style={{ marginTop: '15px', padding: '10px', background: '#f0fdf4', borderRadius: '6px', border: '1px solid #86efac' }}>
          <p style={{ margin: '0 0 5px 0', fontWeight: '600', color: '#166534', fontSize: '14px' }}>
            📝 Resolution Note:
          </p>
          <p style={{ margin: 0, fontSize: '14px', color: '#166534' }}>
            {complaint.resolutionNote}
          </p>
        </div>
      )}

      {/* Show existing feedback if already submitted */}
      {hasFeedback && (
        <div className="feedback-display" style={{
          marginTop: '15px',
          padding: '10px',
          background: isLowRating ? '#fef2f2' : '#f8fafc',
          borderRadius: '6px',
          borderLeft: isLowRating ? '3px solid #ef4444' : '3px solid #4F46E5'
        }}>
          <p style={{ margin: '0 0 5px 0', fontWeight: '600', color: '#1e293b' }}>Your Feedback:</p>
          <div style={{ fontSize: '18px', color: '#f59e0b', marginBottom: '5px' }}>
            {'★'.repeat(complaint.rating)}
            <span style={{ color: '#e2e8f0' }}>{'★'.repeat(5 - complaint.rating)}</span>
          </div>
          {complaint.feedbackComment && (
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#475569', fontStyle: 'italic' }}>
              "{complaint.feedbackComment}"
            </p>
          )}

          {/* Show reopen button for low ratings */}
          {isLowRating && isResolved && (
            <button
              onClick={handleReopenComplaint}
              disabled={reopening}
              style={{
                marginTop: '10px',
                padding: '8px 16px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: reopening ? 'not-allowed' : 'pointer',
                width: '100%',
                opacity: reopening ? 0.6 : 1
              }}
            >
              {reopening ? '🔄 Reopening...' : '🔄 Not Satisfied? Reopen Complaint'}
            </button>
          )}
        </div>
      )}

      {/* Show feedback form for resolved complaints without feedback */}
      {isResolved && !hasFeedback && !showFeedbackForm && (
        <button
          onClick={() => setShowFeedbackForm(true)}
          style={{
            marginTop: '10px',
            padding: '8px 16px',
            background: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            width: '100%'
          }}
        >
          📝 Provide Feedback
        </button>
      )}

      {/* Feedback Form */}
      {showFeedbackForm && (
        <form onSubmit={handleFeedbackSubmit} style={{ marginTop: '15px', padding: '15px', background: '#f8fafc', borderRadius: '6px' }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>Rate this resolution:</p>
          <div style={{ marginBottom: '10px' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                onClick={() => setRating(star)}
                style={{
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: star <= rating ? '#f59e0b' : '#e2e8f0'
                }}
              >
                ★
              </span>
            ))}
          </div>
          <textarea
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
            placeholder="Share your experience (optional)"
            rows="3"
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '10px' }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                flex: 1,
                padding: '8px',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
            <button
              type="button"
              onClick={() => setShowFeedbackForm(false)}
              style={{
                flex: 1,
                padding: '8px',
                background: '#64748b',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {onDelete && (
        <button
          onClick={() => onDelete(complaint.id)}
          style={{
            marginTop: '15px',
            padding: '12px 20px',
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            width: '100%',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 2px 4px rgba(239, 68, 68, 0.2)';
          }}
        >
          <span style={{ fontSize: '18px' }}>🗑️</span>
          <span>Delete Complaint</span>
        </button>
      )}
    </div>
  );
};

export default ComplaintCard;



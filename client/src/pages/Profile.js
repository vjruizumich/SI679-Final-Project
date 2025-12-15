import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { handleGet, handleDelete, handlePatch } from '../api/apiClient';

const StarRatingInput = ({ rating, setRating }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-input-row" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star-icon ${(hover || rating) >= star ? 'filled' : ''}`}
          onClick={() => setRating(star)}
          onMouseEnter={() => setHover(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const EditModal = ({ review, onClose, onSave }) => {
  const [rating, setRating] = useState(review.rating);
  const [text, setText] = useState(review.text);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 style={{ marginTop: 0 }}>Edit Review: {review.gameTitle}</h2>
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '8px', color: '#99aabb' }}>Rating</label>
          <StarRatingInput rating={rating} setRating={setRating} />
          
        </div>
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '8px', color: '#99aabb' }}>Review</label>
          <textarea 
            rows="5" 
            value={text} 
            onChange={(e) => setText(e.target.value)} 
          />
        </div>
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button onClick={() => onSave(review._id, { rating, text })}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

const ConfirmModal = ({ title, onClose, onConfirm }) => (
  <div className="modal-overlay">
    <div className="modal-content">
      <h3 style={{ marginTop: 0 }}>Delete Review?</h3>
      <p>Are you sure you want to delete your review for <strong>{title}</strong>?</p>
      <div className="modal-actions">
        <button className="btn-cancel" onClick={onClose}>Cancel</button>
        <button onClick={onConfirm}>Yes, Delete</button>
      </div>
    </div>
  </div>
);

export default function Profile({ currentUser }) {
  const { userId } = useParams();
  const [reviews, setReviews] = useState([]);
  const [profileName, setProfileName] = useState('User');
  
  const [editingReview, setEditingReview] = useState(null);
  const [deletingReview, setDeletingReview] = useState(null);

  const isMyProfile = currentUser && currentUser.id === userId;

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await handleGet(`/reviews/user/${userId}`);
        setReviews(data);
        if (data.length > 0) setProfileName(data[0].username);
        else if (isMyProfile) setProfileName(currentUser.username);
      } catch (err) {
        console.error(err);
      }
    };
    fetchReviews();
  }, [userId, currentUser, isMyProfile]);

  const saveEdit = async (reviewId, updatedData) => {
    try {
      await handlePatch(`/reviews/${reviewId}`, updatedData);
      setReviews(prev => prev.map(r => 
        r._id === reviewId ? { ...r, ...updatedData } : r
      ));
      setEditingReview(null); 
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deletingReview) return;
    try {
      await handleDelete(`/reviews/${deletingReview._id}`);
      setReviews(prev => prev.filter(r => r._id !== deletingReview._id));
      setDeletingReview(null); 
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      {editingReview && (
        <EditModal 
          review={editingReview} 
          onClose={() => setEditingReview(null)} 
          onSave={saveEdit} 
        />
      )}
      {deletingReview && (
        <ConfirmModal 
          title={deletingReview.gameTitle} 
          onClose={() => setDeletingReview(null)} 
          onConfirm={confirmDelete} 
        />
      )}

      <div style={{ borderBottom: '1px solid #333', paddingBottom: '20px', marginBottom: '30px' }}>
        <h1>{profileName}'s Reviews</h1> 
        <p style={{ color: '#99aabb' }}>{reviews.length} Games Logged</p>
      </div>

      <div className="grid">
        {reviews.map((review) => (
          <div key={review._id} className="review-item" style={{ border: 'none', background: '#1e2228' }}>
            
            <div className="card-info">
              <div className="card-header-row">
                <Link to={`/game/${review.gameId}`} style={{ flex: 1, minWidth: 0 }}>
                  <h3 className="card-title" style={{ fontSize: '1.2rem', whiteSpace: 'normal' }}>{review.gameTitle}</h3>
                </Link>

                {isMyProfile && (
                  <div style={{ display: 'flex', flexShrink: 0 }}>
                    <button 
                      className="icon-btn" 
                      title="Edit"
                      onClick={() => setEditingReview(review)}
                    >
                      ✎
                    </button>
                    <button 
                      className="icon-btn" 
                      title="Delete"
                      style={{ borderColor: '#ff4444', color: '#ff4444' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#ff4444'; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#ff4444'; }}
                      onClick={() => setDeletingReview(review)}
                    >
                      🗑
                    </button>
                  </div>
                )}
              </div>

              <div className="star-rating">{'★'.repeat(review.rating)}</div>
              <p style={{ fontSize: '0.9rem', color: '#ccc', marginTop: '10px' }}>"{review.text}"</p>
              <p className="card-meta" style={{ marginTop: '10px' }}>
                {new Date(review.timestamp).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p>No reviews yet.</p>}
      </div>
    </div>
  );
}
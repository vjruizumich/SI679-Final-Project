import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import io from 'socket.io-client';
import { handleGet, handlePost, handlePatch, handleDelete as apiDelete } from '../api/apiClient';

const SOCKET_URL = 'http://localhost:6790';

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
        <h2 style={{ marginTop: 0 }}>Edit Review</h2>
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

const ReviewCard = ({ review, user, onLike, onCommentSubmit, onDelete, onEdit }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const isLiked = user && review.likes && review.likes.includes(user.id);
  const isOwner = user && review.userId === user.id;

  const handleComment = (e) => {
    e.preventDefault();
    if (!user) return alert("Please login to comment");
    onCommentSubmit(review._id, commentText);
    setCommentText('');
  };

  return (
    <div className="review-item">
      <div className="review-header">
        <div>
          <Link to={`/user/${review.userId}`} className="review-user">
            {review.username || 'Anonymous'}
          </Link>
          <span className="star-rating">{'★'.repeat(review.rating)}</span>
        </div>
        <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
          <span style={{ fontSize: '0.8rem' }}>{new Date(review.timestamp).toLocaleDateString()}</span>
          
          {isOwner && (
             <>
               <button 
                 onClick={() => onEdit(review)}
                 style={{background:'none', border:'none', color:'#00e054', cursor:'pointer', padding:0, marginRight:'5px'}}
                 title="Edit Review"
               >
                 ✎
               </button>

               <button 
                 onClick={() => onDelete(review._id)}
                 style={{background:'none', border:'none', color:'#00e054', cursor:'pointer', padding:0}}
                 title="Delete Review"
               >
                 🗑
               </button>
             </>
          )}
        </div>
      </div>

      <p className="review-text">{review.text}</p>

      <div style={{ display: 'flex', gap: '20px', marginTop: '15px', borderTop: '1px solid #2c3440', paddingTop: '10px' }}>
        <button 
          onClick={() => onLike(review._id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isLiked ? '#00e054' : '#99aabb', display: 'flex', alignItems: 'center', gap: '5px', padding: 0 }}
        >
          <span style={{fontSize: '1.2rem'}}>♥</span> {review.likes ? review.likes.length : 0}
        </button>

        <button 
          onClick={() => {
            if (!user) return alert("Please login to view or add comments.");
            setShowComments(!showComments);
          }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#99aabb', display: 'flex', alignItems: 'center', gap: '5px', padding: 0 }}
        >
          <span style={{fontSize: '1.2rem'}}>💬</span> {review.comments ? review.comments.length : 0}
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: '15px', paddingLeft: '20px', borderLeft: '2px solid #2c3440' }}>
          
          {review.comments && review.comments.map((c, idx) => (
            <div key={idx} style={{ marginBottom: '10px', fontSize: '0.9rem' }}>
              <span style={{ fontWeight: 'bold', color: '#fff', marginRight:'5px' }}>{c.username}:</span>
              <span style={{ color: '#ccc' }}>{c.text}</span>
            </div>
          ))}

          <form onSubmit={handleComment} style={{ display: 'flex', marginTop: '10px', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Write a comment..." 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #445566', background: '#14181c', color: 'white', flex: 1 }}
            />
            <button type="submit" style={{ padding: '8px 15px', fontSize: '0.8rem' }}>Post</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default function GameDetail({ user }) {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 0, text: '' });
  const [sortOption, setSortOption] = useState('newest'); 
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    handleGet(`/games/${id}`).then(setGame).catch(console.error);
    handleGet(`/reviews/${id}`).then(setReviews).catch(console.error);
  }, [id]);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    
    socket.on('updateReview', (updatedReview) => {
       setReviews(prev => prev.map(r => r._id === updatedReview._id ? updatedReview : r));
    });

    socket.on('newReview', (incoming) => {
      if (String(incoming.gameId) === String(id)) {
        setReviews(prev => [incoming, ...prev]);
      }
    });

    socket.on('deleteReview', (deletedId) => {
        setReviews(prev => prev.filter(r => r._id !== deletedId));
    });

    return () => socket.disconnect();
  }, [id]);

  const handleLike = async (reviewId) => {
    if (!user) return alert("Please login to like reviews.");
    try {
        await handlePost(`/reviews/${reviewId}/like`, {});
    } catch (err) { console.error(err); }
  };

  const handleCommentSubmit = async (reviewId, text) => {
      try {
          await handlePost(`/reviews/${reviewId}/comments`, { text });
      } catch (err) { console.error(err); }
  };

  const handleUpdateReview = async (reviewId, updates) => {
    try {
      await handlePatch(`/reviews/${reviewId}`, updates);
      setEditingReview(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (reviewId) => {
    if(!window.confirm("Delete this review?")) return;
    try {
        await apiDelete(`/reviews/${reviewId}`);
    } catch (err) { 
        console.error(err); 
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login');
    if (newReview.rating === 0) return alert('Please select a rating');

    try {
      await handlePost('/reviews', {
        userId: user.id,
        username: user.username,
        gameId: parseInt(id),
        gameTitle: game?.name,
        rating: newReview.rating,
        text: newReview.text
      });
      setNewReview({ rating: 0, text: '' });
    } catch (err) { console.error(err); }
  };

  const getSortedReviews = () => {
      let sorted = [...reviews];
      if (sortOption === 'newest') sorted.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
      if (sortOption === 'oldest') sorted.sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
      if (sortOption === 'rating_high') sorted.sort((a,b) => b.rating - a.rating);
      if (sortOption === 'rating_low') sorted.sort((a,b) => a.rating - b.rating);
      return sorted;
  };

  if (!game) return <div className="container" style={{marginTop:'50px'}}>Loading...</div>;

  return (
    <div className="container">
      {editingReview && (
        <EditModal 
          review={editingReview} 
          onClose={() => setEditingReview(null)} 
          onSave={handleUpdateReview} 
        />
      )}

      <div className="game-hero">
        {game.background_image ? 
          <img src={game.background_image} alt={game.name} className="game-poster" /> :
          <div className="game-poster" style={{background:'#333', display:'flex', alignItems:'center', justifyContent:'center'}}>No Image</div>
        }
        <div className="game-meta">
          <h1>{game.name}</h1>
          <p>Released: {game.released}</p>
          <div dangerouslySetInnerHTML={{ __html: game.description }} style={{ color: '#bbb', maxHeight: '200px', overflowY: 'auto', paddingRight: '10px' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
        <div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
             <h3>Reviews ({reviews.length})</h3>
             
             <select 
               value={sortOption} 
               onChange={(e) => setSortOption(e.target.value)}
               style={{background: '#1e2228', color:'white', border:'1px solid #2c3440', padding:'5px 10px', borderRadius:'4px'}}
             >
                 <option value="newest">Newest First</option>
                 <option value="oldest">Oldest First</option>
                 <option value="rating_high">Highest Rated</option>
                 <option value="rating_low">Lowest Rated</option>
             </select>
          </div>

          <div className="review-feed">
            {getSortedReviews().map((review) => (
               <ReviewCard 
                  key={review._id} 
                  review={review} 
                  user={user} 
                  onLike={handleLike} 
                  onCommentSubmit={handleCommentSubmit}
                  onDelete={handleDelete}
                  onEdit={setEditingReview}
               />
            ))}
            {reviews.length === 0 && <p>No reviews yet.</p>}
          </div>
        </div>

        <div>
          <div style={{ background: '#1e2228', padding: '20px', borderRadius: '4px', position: 'sticky', top: '20px' }}>
            <h4 style={{ marginTop: 0 }}>Log this Game</h4>
            {user ? (
              <form onSubmit={handleSubmitReview}>
                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', color: '#99aabb' }}>Rating</label>
                  <StarRatingInput 
                    rating={newReview.rating} 
                    setRating={(val) => setNewReview({...newReview, rating: val})} 
                  />
                </div>
                <div className="form-group" style={{ marginTop: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#99aabb' }}>Review</label>
                  <textarea 
                    rows="5"
                    placeholder="Write your thoughts..."
                    value={newReview.text}
                    onChange={(e) => setNewReview({...newReview, text: e.target.value})}
                    style={{ resize: 'vertical' }}
                  />
                </div>
                <button type="submit" style={{ width: '100%', marginTop: '10px' }}>Log Review</button>
              </form>
            ) : (
              <p><Link to="/login" style={{ color: '#40bcf4' }}>Login</Link> to review.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
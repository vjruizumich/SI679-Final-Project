import React, { useState, useEffect } from 'react';
import { handleGet } from '../api/apiClient';
import { Link } from 'react-router-dom';
import io from 'socket.io-client';

const SOCKET_URL = "http://localhost:6790";

export default function Home() {
  const [query, setQuery] = useState('');
  const [games, setGames] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);

  useEffect(() => {
    handleGet('/reviews/recent')
      .then(setRecentReviews)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.on('newReview', (newReview) => {
      setRecentReviews(prev => [newReview, ...prev].slice(0, 10));
    });
    
    return () => socket.disconnect();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    try {
      const results = await handleGet(`/games/search?query=${query}`);
      setGames(results);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Track games you've played.</h1>
        <form onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Search for a game..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: '500px', margin: '0 auto' }}
          />
        </form>
      </div>

      {games.length > 0 && (
        <div className="grid">
          {games.map((game) => (
            <Link to={`/game/${game.id}`} key={game.id}>
              <div className="game-card">
                {game.background_image ? (
                  <img src={game.background_image} alt={game.name} />
                ) : (
                  <div style={{height: '250px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>No Image</div>
                )}
                <div className="card-info">
                  <p className="card-title">{game.name}</p>
                  <span className="card-meta">
                    {game.released ? game.released.split('-')[0] : 'N/A'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="recent-section">
        <h3>Just Reviewed</h3>
        <div className="recent-row">
          {recentReviews.map((review) => (
            <Link to={`/game/${review.gameId}`} key={review._id} style={{ textDecoration: 'none' }}>
              <div className="recent-card">
                <div>
                  <h4 style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: 'white' }}>{review.gameTitle}</h4>
                  <div style={{ color: '#00e054', fontSize: '0.8rem' }}>{'★'.repeat(review.rating)}</div>
                  <p style={{ fontSize: '0.8rem', color: '#99aabb', margin: '5px 0' }}>
                    by <span style={{ color: 'white' }}>{review.username}</span>
                  </p>
                  <p style={{ fontSize: '0.9rem', color: '#ccc', fontStyle: 'italic' }}>
                    "{review.text.length > 50 ? review.text.substring(0, 50) + '...' : review.text}"
                  </p>
                </div>
              </div>
            </Link>
          ))}
          {recentReviews.length === 0 && <p style={{color: '#666'}}>No reviews yet.</p>}
        </div>
      </div>
    </div>
  );
}
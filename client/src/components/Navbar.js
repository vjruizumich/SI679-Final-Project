import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="logo">GameBoxd</Link>
        <div className="nav-links">
          <Link to="/" className={isActive('/')}>Games</Link>
          {user ? (
            <>
              <Link to={`/user/${user.id}`} className={isActive(`/user/${user.id}`)}>
                {user.username}
              </Link>
              <span onClick={onLogout} style={{ cursor: 'pointer', marginLeft: '20px', color: '#99aabb' }}>
                LOGOUT
              </span>
            </>
          ) : (
            <Link to="/login" className={isActive('/login')}>Login / Register</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
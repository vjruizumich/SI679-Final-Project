import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import GameDetail from './pages/GameDetail';
import Login from './pages/Login';
import Profile from './pages/Profile';

function App() {
  const [user, setUser] = useState(null); 

  useEffect(() => {
    const token = localStorage.getItem('token');
  }, []);

  const handleLogout = () => {
      localStorage.removeItem('token');
      setUser(null);
  };

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/game/:id" element={<GameDetail user={user} />} />
          <Route path="/user/:userId" element={<Profile currentUser={user} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
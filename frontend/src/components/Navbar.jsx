import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../context/AppContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount, total } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🍰 <span>Cake Delight</span></Link>
      <div className="nav-links">
        <Link to="/">Catalog</Link>
        {isAuthenticated && <Link to="/basket">🛒 Basket ({itemCount} • ₹{total})</Link>}
        {isAuthenticated && <Link to="/orders">📦 My Orders</Link>}
        {isAuthenticated ? (
          <>
            <span className="nav-user">Hi, {user?.username}</span>
            <button className="nav-button" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
}

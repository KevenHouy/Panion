import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { FaHome, FaSearch, FaUser, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import './Layout.css';

const Layout = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <FaUser className="logo-icon" />
              <h1>Panion</h1>
            </Link>
            <nav className="nav">
              <Link to="/" className="nav-link">
                <FaHome className="nav-icon" />
                <span>Home</span>
              </Link>
              <Link to="/browse" className="nav-link">
                <FaSearch className="nav-icon" />
                <span>Browse</span>
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="nav-link">
                    <FaTachometerAlt className="nav-icon" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to={`/profile/${user?.id}`} className="nav-link">
                    <FaUser className="nav-icon" />
                    <span>Profile</span>
                  </Link>
                  <button onClick={handleLogout} className="btn btn-secondary">
                    <FaSignOutAlt /> <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="nav-link">
                    <FaSignInAlt className="nav-icon" />
                    <span>Login</span>
                  </Link>
                  <Link to="/register" className="nav-link">
                    <FaUserPlus className="nav-icon" />
                    <span>Register</span>
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 Panion. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

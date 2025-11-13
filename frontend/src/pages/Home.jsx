import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaShieldAlt, 
  FaLock, 
  FaHandshake, 
  FaBrain, 
  FaCalendarAlt, 
  FaCreditCard,
  FaUsers,
  FaHeart,
  FaStar,
  FaSearch
} from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-image">
              <FaUsers className="hero-icon" />
            </div>
            <h1>Welcome to Panion</h1>
            <p className="hero-subtitle">Rent a Friend - Safe, Verified Companionship</p>
            <p className="hero-description">
              Connect with friendly companions for meaningful conversations, activities, 
              and quality time together. All interactions are safe, verified, and transparent.
            </p>
            <div className="hero-actions">
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn btn-primary">
                    <FaUsers /> <span>Get Started</span>
                  </Link>
                  <Link to="/browse" className="btn btn-secondary">
                    <FaSearch /> <span>Browse Companions</span>
                  </Link>
                </>
              ) : (
                <Link to="/browse" className="btn btn-primary">
                  <FaSearch /> <span>Browse Companions</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose Panion?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FaShieldAlt />
              </div>
              <h3>Verified Profiles</h3>
              <p>All companions are verified with ID and selfie verification for your safety.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaLock />
              </div>
              <h3>Safe & Transparent</h3>
              <p>Every interaction is monitored, and both parties can review each other.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaHandshake />
              </div>
              <h3>Flexible Options</h3>
              <p>Choose from talk sessions, activities, or both. Meet in-person or virtually.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaBrain />
              </div>
              <h3>MBTI Matching</h3>
              <p>Find companions based on personality types and shared interests.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaCalendarAlt />
              </div>
              <h3>Easy Booking</h3>
              <p>Simple scheduling system with calendar integration and reminders.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaCreditCard />
              </div>
              <h3>Secure Payments</h3>
              <p>Safe and secure payment processing with Stripe integration.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <FaUsers className="stat-icon" />
              <h3>1000+</h3>
              <p>Active Users</p>
            </div>
            <div className="stat-item">
              <FaHeart className="stat-icon" />
              <h3>5000+</h3>
              <p>Successful Connections</p>
            </div>
            <div className="stat-item">
              <FaStar className="stat-icon" />
              <h3>4.8/5</h3>
              <p>Average Rating</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

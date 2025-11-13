import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  FaMapMarkerAlt, 
  FaBrain, 
  FaStar, 
  FaCheckCircle, 
  FaCalendarAlt, 
  FaClock,
  FaHandshake,
  FaComments,
  FaVideo,
  FaUser,
  FaBook
} from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import { toast } from 'react-toastify';
import './Profile.css';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const isOwnProfile = currentUser?.id === id;

  const { data, isLoading, error } = useQuery(
    ['profile', id],
    async () => {
      const response = await api.get(`/profiles/${id}`);
      return response.data.profile;
    }
  );

  const { data: reviewsData } = useQuery(
    ['reviews', id],
    async () => {
      const response = await api.get(`/reviews/user/${id}`);
      return response.data.reviews;
    },
    { enabled: !!id }
  );

  const { data: availabilityData } = useQuery(
    ['availability', id],
    async () => {
      const response = await api.get(`/profiles/${id}/availability`);
      return response.data.availability;
    },
    { enabled: !!id && data?.role === 'provider' }
  );

  const getPlaceholderAvatar = (name) => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=667eea&color=fff&size=300&bold=true`;
  };

  const getMeetingTypeIcon = (type) => {
    switch(type) {
      case 'talk': return <FaComments />;
      case 'activities': return <FaHandshake />;
      case 'virtual': return <FaVideo />;
      case 'both': return <FaHandshake />;
      default: return <FaHandshake />;
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">Error loading profile: {error.message}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container">
        <div className="error">Profile not found</div>
      </div>
    );
  }

  const handleBookSession = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/booking/${id}`);
  };

  return (
    <div className="profile">
      <div className="container">
        <div className="profile-header">
          <div className="profile-avatar-container">
            <img
              src={data.profile_picture_url || getPlaceholderAvatar(`${data.first_name} ${data.last_name}`)}
              alt={`${data.first_name} ${data.last_name}`}
              className="profile-avatar"
              onError={(e) => {
                e.target.src = getPlaceholderAvatar(`${data.first_name} ${data.last_name}`);
              }}
            />
            {data.is_verified && (
              <div className="verified-badge-large">
                <FaCheckCircle />
                <span>Verified</span>
              </div>
            )}
          </div>
          <div className="profile-info">
            <h1>
              {data.first_name} {data.last_name}
              {data.is_verified && <FaCheckCircle className="verified-icon" />}
            </h1>
            <div className="profile-meta">
              {data.age && (
                <span className="meta-item">
                  <FaUser /> Age: {data.age}
                </span>
              )}
              {data.location && (
                <span className="meta-item">
                  <FaMapMarkerAlt /> {data.location}
                </span>
              )}
              {data.mbti_type && (
                <span className="meta-item">
                  <FaBrain /> MBTI: {data.mbti_type}
                </span>
              )}
            </div>
            <div className="profile-rating">
              <FaStar className="star-icon" />
              <span className="rating-value">{data.average_rating?.toFixed(1) || 'N/A'}</span>
              <span className="rating-count">({data.total_reviews || 0} reviews)</span>
            </div>
          </div>
          {!isOwnProfile && isAuthenticated && currentUser?.role === 'client' && (
            <button onClick={handleBookSession} className="btn btn-primary btn-large">
              <FaBook /> Book Session
            </button>
          )}
        </div>

        <div className="profile-content">
          <div className="profile-section">
            <h2><FaUser /> About</h2>
            <p>{data.bio || 'No bio available'}</p>
          </div>

          {data.meeting_types && data.meeting_types.length > 0 && (
            <div className="profile-section">
              <h2><FaHandshake /> Meeting Types</h2>
              <div className="meeting-types">
                {data.meeting_types.map((type, index) => (
                  <span key={index} className="meeting-type-badge">
                    {getMeetingTypeIcon(type)}
                    <span>{type}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.interests && data.interests.length > 0 && (
            <div className="profile-section">
              <h2><FaBrain /> Interests</h2>
              <div className="interests">
                {data.interests.map((interest, index) => (
                  <span key={index} className="interest-badge">
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {availabilityData && availabilityData.length > 0 && (
            <div className="profile-section">
              <h2><FaCalendarAlt /> Availability</h2>
              <div className="availability">
                {availabilityData.map((slot, index) => (
                  <div key={index} className="availability-slot">
                    <FaClock className="clock-icon" />
                    <span className="day">{getDayName(slot.day_of_week)}</span>
                    <span className="time">{slot.start_time} - {slot.end_time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reviewsData && reviewsData.length > 0 && (
            <div className="profile-section">
              <h2><FaStar /> Reviews</h2>
              <div className="reviews">
                {reviewsData.map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <FaUser className="reviewer-icon" />
                        <span className="reviewer-name">
                          {review.first_name} {review.last_name}
                        </span>
                      </div>
                      <div className="review-rating">
                        {[...Array(5)].map((_, i) => (
                          <FaStar 
                            key={i} 
                            className={i < review.rating ? 'star-filled' : 'star-empty'} 
                          />
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="review-comment">{review.comment}</p>
                    )}
                    <p className="review-date">
                      {new Date(review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getDayName = (dayOfWeek) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek];
};

export default Profile;

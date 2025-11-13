import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaStar, FaMapMarkerAlt, FaUserCircle, FaBrain, FaHandshake, FaComments, FaVideo } from 'react-icons/fa';
import api from '../services/api';
import './Browse.css';

const Browse = () => {
  const [filters, setFilters] = useState({
    mbtiType: '',
    meetingType: '',
    minRating: 0,
    interests: '',
    page: 1,
    limit: 20
  });

  const { data, isLoading, error, refetch } = useQuery(
    ['providers', filters],
    async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && key !== 'page') {
          params.append(key, value);
        }
      });
      params.append('page', filters.page);
      
      const response = await api.get(`/search/providers?${params.toString()}`);
      return response.data;
    }
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleNextPage = () => {
    setFilters(prev => ({ ...prev, page: prev.page + 1 }));
  };

  const handlePrevPage = () => {
    setFilters(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }));
  };

  const getMeetingTypeIcon = (type) => {
    switch(type) {
      case 'talk': return <FaComments />;
      case 'activities': return <FaHandshake />;
      case 'virtual': return <FaVideo />;
      default: return <FaHandshake />;
    }
  };

  const getPlaceholderAvatar = (name) => {
    const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=667eea&color=fff&size=200&bold=true`;
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading companions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">Error loading companions: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="browse">
      <div className="container">
        <div className="browse-header">
          <h1><FaSearch className="header-icon" /> Browse Companions</h1>
          <p>Find the perfect companion for your needs</p>
        </div>
        
        <div className="filters">
          <div className="filters-header">
            <FaFilter className="filter-icon" />
            <h3>Filters</h3>
          </div>
          <div className="filters-grid">
            <div className="filter-group">
              <label><FaBrain /> MBTI Type</label>
              <select
                value={filters.mbtiType}
                onChange={(e) => handleFilterChange('mbtiType', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="INTJ">INTJ</option>
                <option value="INTP">INTP</option>
                <option value="ENTJ">ENTJ</option>
                <option value="ENTP">ENTP</option>
                <option value="INFJ">INFJ</option>
                <option value="INFP">INFP</option>
                <option value="ENFJ">ENFJ</option>
                <option value="ENFP">ENFP</option>
                <option value="ISTJ">ISTJ</option>
                <option value="ISFJ">ISFJ</option>
                <option value="ESTJ">ESTJ</option>
                <option value="ESFJ">ESFJ</option>
                <option value="ISTP">ISTP</option>
                <option value="ISFP">ISFP</option>
                <option value="ESTP">ESTP</option>
                <option value="ESFP">ESFP</option>
              </select>
            </div>

            <div className="filter-group">
              <label><FaHandshake /> Meeting Type</label>
              <select
                value={filters.meetingType}
                onChange={(e) => handleFilterChange('meetingType', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="talk">Talk</option>
                <option value="activities">Activities</option>
                <option value="both">Both</option>
                <option value="virtual">Virtual</option>
              </select>
            </div>

            <div className="filter-group">
              <label><FaStar /> Minimum Rating</label>
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={filters.minRating}
                onChange={(e) => handleFilterChange('minRating', e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label><FaSearch /> Interests</label>
              <input
                type="text"
                value={filters.interests}
                onChange={(e) => handleFilterChange('interests', e.target.value)}
                placeholder="e.g., hiking, reading, movies"
              />
            </div>
          </div>
        </div>

        <div className="providers-grid">
          {data?.providers?.map((provider) => (
            <div key={provider.user_id} className="provider-card">
              <div className="provider-avatar-container">
                <img
                  src={provider.profile_picture_url || getPlaceholderAvatar(`${provider.first_name} ${provider.last_name}`)}
                  alt={`${provider.first_name} ${provider.last_name}`}
                  className="provider-avatar"
                  onError={(e) => {
                    e.target.src = getPlaceholderAvatar(`${provider.first_name} ${provider.last_name}`);
                  }}
                />
                {provider.is_verified && (
                  <div className="verified-badge">
                    <FaUserCircle />
                  </div>
                )}
              </div>
              <h3>{provider.first_name} {provider.last_name}</h3>
              {provider.mbti_type && (
                <p className="mbti">
                  <FaBrain /> {provider.mbti_type}
                </p>
              )}
              <p className="rating">
                <FaStar /> {provider.average_rating?.toFixed(1) || 'N/A'} 
                <span className="review-count">({provider.total_reviews || 0} reviews)</span>
              </p>
              {provider.location && (
                <p className="location">
                  <FaMapMarkerAlt /> {provider.location}
                </p>
              )}
              {provider.meeting_types && provider.meeting_types.length > 0 && (
                <div className="meeting-types">
                  {provider.meeting_types.map((type, index) => (
                    <span key={index} className="meeting-type-badge">
                      {getMeetingTypeIcon(type)}
                      <span>{type}</span>
                    </span>
                  ))}
                </div>
              )}
              {provider.bio && (
                <p className="bio">{provider.bio.substring(0, 100)}...</p>
              )}
              <Link
                to={`/profile/${provider.user_id}`}
                className="btn btn-primary"
              >
                View Profile
              </Link>
            </div>
          ))}
        </div>

        {data?.pagination && (
          <div className="pagination">
            <button
              onClick={handlePrevPage}
              disabled={data.pagination.page === 1}
              className="btn btn-secondary"
            >
              Previous
            </button>
            <span>
              Page {data.pagination.page} of {data.pagination.totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={data.pagination.page >= data.pagination.totalPages}
              className="btn btn-secondary"
            >
              Next
            </button>
          </div>
        )}

        {data?.providers?.length === 0 && (
          <div className="no-results">
            <FaSearch className="no-results-icon" />
            <p>No companions found matching your criteria.</p>
            <p>Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Browse;

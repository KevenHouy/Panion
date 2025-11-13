import React from 'react';
import { useQuery, useMutation } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaCalendarCheck, 
  FaCalendarTimes, 
  FaUser, 
  FaSearch, 
  FaEdit,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaStar,
  FaClock,
  FaDollarSign,
  FaUserCircle
} from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuthStore();

  const { data: bookingsData, isLoading: bookingsLoading, refetch } = useQuery(
    'bookings',
    async () => {
      const response = await api.get('/bookings/me');
      return response.data.bookings;
    },
    { enabled: !!user }
  );

  const { data: profileData } = useQuery(
    'profile',
    async () => {
      const response = await api.get('/profiles/me');
      return response.data.profile;
    },
    { enabled: !!user }
  );

  const acceptMutation = useMutation(
    async (bookingId) => {
      const response = await api.post(`/bookings/${bookingId}/accept`);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Booking accepted!');
        refetch();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to accept booking');
      }
    }
  );

  const rejectMutation = useMutation(
    async (bookingId) => {
      const response = await api.post(`/bookings/${bookingId}/reject`, { reason: '' });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Booking rejected');
        refetch();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reject booking');
      }
    }
  );

  const handleAcceptBooking = (bookingId) => {
    acceptMutation.mutate(bookingId);
  };

  const handleRejectBooking = (bookingId) => {
    if (window.confirm('Are you sure you want to reject this booking?')) {
      rejectMutation.mutate(bookingId);
    }
  };

  if (bookingsLoading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const upcomingBookings = bookingsData?.filter(
    (booking) => 
      (booking.status === 'pending' || booking.status === 'accepted') &&
      new Date(booking.start_time) > new Date()
  ) || [];

  const pastBookings = bookingsData?.filter(
    (booking) => 
      booking.status === 'completed' || 
      new Date(booking.start_time) < new Date()
  ) || [];

  const getPlaceholderAvatar = (name) => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=667eea&color=fff&size=64&bold=true`;
  };

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <FaTachometerAlt className="dashboard-icon" />
          <h1>Dashboard</h1>
        </div>
        <div className="dashboard-welcome">
          <div className="welcome-content">
            <FaUserCircle className="welcome-icon" />
            <div>
              <p className="welcome-text">Welcome back, {profileData?.first_name || user?.email}!</p>
              <p className="welcome-role">{user?.role === 'client' ? 'Client' : 'Provider'}</p>
            </div>
          </div>
          {user?.role === 'client' && (
            <Link to="/browse" className="btn btn-primary">
              <FaSearch /> <span>Browse Companions</span>
            </Link>
          )}
          {user?.role === 'provider' && (
            <Link to={`/profile/${user?.id}`} className="btn btn-primary">
              <FaEdit /> <span>Edit Profile</span>
            </Link>
          )}
        </div>

        <div className="dashboard-sections">
          <div className="dashboard-section">
            <h2>
              <FaCalendarCheck className="section-icon" />
              Upcoming Bookings
            </h2>
            {upcomingBookings.length > 0 ? (
              <div className="bookings-list">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-avatar">
                      <img
                        src={booking.profile_picture_url || getPlaceholderAvatar(`${booking.first_name} ${booking.last_name}`)}
                        alt={`${booking.first_name} ${booking.last_name}`}
                        onError={(e) => {
                          e.target.src = getPlaceholderAvatar(`${booking.first_name} ${booking.last_name}`);
                        }}
                      />
                    </div>
                    <div className="booking-info">
                      <h3>
                        {user?.role === 'client' 
                          ? booking.first_name + ' ' + booking.last_name
                          : booking.first_name + ' ' + booking.last_name}
                      </h3>
                      <p className="booking-time">
                        <FaClock /> {new Date(booking.start_time).toLocaleString()}
                      </p>
                      <p className="booking-status">
                        Status: <span className={`status-${booking.status}`}>{booking.status}</span>
                      </p>
                      <p className="booking-price">
                        <FaDollarSign /> {booking.price}
                      </p>
                    </div>
                    <div className="booking-actions">
                      <Link
                        to={`/booking/${booking.id}/detail`}
                        className="btn btn-secondary"
                      >
                        <FaEye /> <span>View Details</span>
                      </Link>
                      {user?.role === 'provider' && booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAcceptBooking(booking.id)}
                            className="btn btn-success"
                            disabled={acceptMutation.isLoading}
                          >
                            <FaCheckCircle /> <span>Accept</span>
                          </button>
                          <button
                            onClick={() => handleRejectBooking(booking.id)}
                            className="btn btn-danger"
                            disabled={rejectMutation.isLoading}
                          >
                            <FaTimesCircle /> <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaCalendarCheck className="empty-icon" />
                <p>No upcoming bookings</p>
              </div>
            )}
          </div>

          <div className="dashboard-section">
            <h2>
              <FaCalendarTimes className="section-icon" />
              Past Bookings
            </h2>
            {pastBookings.length > 0 ? (
              <div className="bookings-list">
                {pastBookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-avatar">
                      <img
                        src={booking.profile_picture_url || getPlaceholderAvatar(`${booking.first_name} ${booking.last_name}`)}
                        alt={`${booking.first_name} ${booking.last_name}`}
                        onError={(e) => {
                          e.target.src = getPlaceholderAvatar(`${booking.first_name} ${booking.last_name}`);
                        }}
                      />
                    </div>
                    <div className="booking-info">
                      <h3>
                        {user?.role === 'client' 
                          ? booking.first_name + ' ' + booking.last_name
                          : booking.first_name + ' ' + booking.last_name}
                      </h3>
                      <p className="booking-time">
                        <FaClock /> {new Date(booking.start_time).toLocaleString()}
                      </p>
                      <p className="booking-status">
                        Status: <span className={`status-${booking.status}`}>{booking.status}</span>
                      </p>
                    </div>
                    <div className="booking-actions">
                      <Link
                        to={`/booking/${booking.id}/detail`}
                        className="btn btn-secondary"
                      >
                        <FaEye /> <span>View Details</span>
                      </Link>
                      {booking.status === 'completed' && (
                        <Link
                          to={`/review/${booking.id}`}
                          className="btn btn-primary"
                        >
                          <FaStar /> <span>Leave Review</span>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaCalendarTimes className="empty-icon" />
                <p>No past bookings</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

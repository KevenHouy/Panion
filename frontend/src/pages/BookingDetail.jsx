import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import api from '../services/api';
import { toast } from 'react-toastify';
import useAuthStore from '../store/authStore';
import './BookingDetail.css';

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data, isLoading, error, refetch } = useQuery(
    ['booking', id],
    async () => {
      const response = await api.get(`/bookings/${id}`);
      return response.data.booking;
    }
  );

  const acceptMutation = useMutation(
    async () => {
      const response = await api.post(`/bookings/${id}/accept`);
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
    async (reason) => {
      const response = await api.post(`/bookings/${id}/reject`, { reason });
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

  const cancelMutation = useMutation(
    async (reason) => {
      const response = await api.post(`/bookings/${id}/cancel`, { reason });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Booking cancelled');
        navigate('/dashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to cancel booking');
      }
    }
  );

  const completeMutation = useMutation(
    async () => {
      const response = await api.post(`/bookings/${id}/complete`);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Booking completed!');
        refetch();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to complete booking');
      }
    }
  );

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container">
        <div className="error">Error loading booking details</div>
      </div>
    );
  }

  const isProvider = user?.role === 'provider';
  const isClient = user?.role === 'client';
  const canAccept = isProvider && data.status === 'pending';
  const canReject = isProvider && data.status === 'pending';
  const canCancel = (isClient || isProvider) && ['pending', 'accepted'].includes(data.status);
  const canComplete = (isClient || isProvider) && data.status === 'accepted';

  return (
    <div className="booking-detail">
      <div className="container">
        <h1>Booking Details</h1>
        
        <div className="booking-detail-card">
          <div className="booking-header">
            <h2>
              {isProvider 
                ? `Booking with ${data.client_first_name} ${data.client_last_name}`
                : `Booking with ${data.provider_first_name} ${data.provider_last_name}`
              }
            </h2>
            <span className={`status-badge status-${data.status}`}>
              {data.status}
            </span>
          </div>

          <div className="booking-info">
            <div className="info-row">
              <span className="info-label">Meeting Type:</span>
              <span className="info-value">{data.meeting_type}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Start Time:</span>
              <span className="info-value">
                {new Date(data.start_time).toLocaleString()}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">End Time:</span>
              <span className="info-value">
                {new Date(data.end_time).toLocaleString()}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Duration:</span>
              <span className="info-value">{data.duration_minutes} minutes</span>
            </div>
            {data.meeting_location && (
              <div className="info-row">
                <span className="info-label">Location:</span>
                <span className="info-value">{data.meeting_location}</span>
              </div>
            )}
            <div className="info-row">
              <span className="info-label">Price:</span>
              <span className="info-value">${data.price}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Payment Status:</span>
              <span className={`info-value status-${data.payment_status}`}>
                {data.payment_status}
              </span>
            </div>
            {data.notes && (
              <div className="info-row">
                <span className="info-label">Notes:</span>
                <span className="info-value">{data.notes}</span>
              </div>
            )}
          </div>

          <div className="booking-actions">
            {canAccept && (
              <button
                onClick={() => acceptMutation.mutate()}
                className="btn btn-success"
                disabled={acceptMutation.isLoading}
              >
                Accept Booking
              </button>
            )}
            {canReject && (
              <button
                onClick={() => {
                  const reason = prompt('Reason for rejection (optional):');
                  rejectMutation.mutate(reason);
                }}
                className="btn btn-danger"
                disabled={rejectMutation.isLoading}
              >
                Reject Booking
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => {
                  const reason = prompt('Reason for cancellation (optional):');
                  cancelMutation.mutate(reason);
                }}
                className="btn btn-danger"
                disabled={cancelMutation.isLoading}
              >
                Cancel Booking
              </button>
            )}
            {canComplete && (
              <button
                onClick={() => completeMutation.mutate()}
                className="btn btn-success"
                disabled={completeMutation.isLoading}
              >
                Mark as Completed
              </button>
            )}
            {data.status === 'completed' && (
              <button
                onClick={() => navigate(`/review/${data.id}`)}
                className="btn btn-primary"
              >
                Leave Review
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetail;



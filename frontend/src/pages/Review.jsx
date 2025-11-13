import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import api from '../services/api';
import { toast } from 'react-toastify';
import './Review.css';

const Review = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { data: bookingData } = useQuery(
    ['booking', bookingId],
    async () => {
      const response = await api.get(`/bookings/${bookingId}`);
      return response.data.booking;
    }
  );

  const createReviewMutation = useMutation(
    async (reviewData) => {
      const response = await api.post('/reviews', reviewData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Review submitted successfully!');
        navigate('/dashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit review');
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating || rating < 1 || rating > 5) {
      toast.error('Please select a rating');
      return;
    }

    const reviewData = {
      bookingId,
      rating,
      comment
    };

    createReviewMutation.mutate(reviewData);
  };

  if (!bookingData) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading booking information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review">
      <div className="container">
        <h1>Leave a Review</h1>
        
        <div className="review-form-container">
          <div className="review-booking-info">
            <h2>
              Review for booking with{' '}
              {bookingData.provider_first_name} {bookingData.provider_last_name}
            </h2>
            <p>
              Meeting Type: {bookingData.meeting_type}
            </p>
            <p>
              Date: {new Date(bookingData.start_time).toLocaleDateString()}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="review-form">
            <div className="form-group">
              <label>Rating</label>
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${star <= rating ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                  >
                    ⭐
                  </button>
                ))}
              </div>
              <p className="rating-text">{rating} out of 5 stars</p>
            </div>

            <div className="form-group">
              <label>Comment (optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input"
                rows="6"
                placeholder="Share your experience..."
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={createReviewMutation.isLoading}
            >
              {createReviewMutation.isLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Review;



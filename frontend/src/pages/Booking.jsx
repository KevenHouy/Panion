import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import api from '../services/api';
import { toast } from 'react-toastify';
import './Booking.css';

const Booking = () => {
  const { id: providerId } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    meetingType: 'talk',
    startTime: null,
    endTime: null,
    durationMinutes: 60,
    meetingLocation: '',
    notes: ''
  });

  const { data: providerData } = useQuery(
    ['provider', providerId],
    async () => {
      const response = await api.get(`/profiles/${providerId}`);
      return response.data.profile;
    }
  );

  const createBookingMutation = useMutation(
    async (bookingData) => {
      const response = await api.post('/bookings', bookingData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Booking request created successfully!');
        navigate('/dashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create booking');
      }
    }
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleStartTimeChange = (date) => {
    setFormData({
      ...formData,
      startTime: date,
      endTime: date ? new Date(date.getTime() + formData.durationMinutes * 60000) : null
    });
  };

  const handleDurationChange = (minutes) => {
    setFormData({
      ...formData,
      durationMinutes: minutes,
      endTime: formData.startTime 
        ? new Date(formData.startTime.getTime() + minutes * 60000)
        : null
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.startTime || !formData.endTime) {
      toast.error('Please select a start time');
      return;
    }

    const bookingData = {
      providerId,
      meetingType: formData.meetingType,
      startTime: formData.startTime.toISOString(),
      endTime: formData.endTime.toISOString(),
      durationMinutes: formData.durationMinutes,
      meetingLocation: formData.meetingLocation,
      notes: formData.notes
    };

    createBookingMutation.mutate(bookingData);
  };

  if (!providerData) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading provider information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking">
      <div className="container">
        <h1>Book a Session with {providerData.first_name}</h1>
        
        <div className="booking-form-container">
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label>Meeting Type</label>
              <select
                name="meetingType"
                value={formData.meetingType}
                onChange={handleChange}
                className="input"
                required
              >
                {providerData.meeting_types?.includes('talk') && (
                  <option value="talk">Talk</option>
                )}
                {providerData.meeting_types?.includes('activities') && (
                  <option value="activities">Activities</option>
                )}
                {providerData.meeting_types?.includes('both') && (
                  <option value="both">Both</option>
                )}
                {providerData.meeting_types?.includes('virtual') && (
                  <option value="virtual">Virtual</option>
                )}
              </select>
            </div>

            <div className="form-group">
              <label>Duration (minutes)</label>
              <select
                value={formData.durationMinutes}
                onChange={(e) => handleDurationChange(parseInt(e.target.value))}
                className="input"
                required
              >
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </div>

            <div className="form-group">
              <label>Start Time</label>
              <DatePicker
                selected={formData.startTime}
                onChange={handleStartTimeChange}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                className="input"
                required
              />
            </div>

            <div className="form-group">
              <label>End Time</label>
              <DatePicker
                selected={formData.endTime}
                onChange={(date) => setFormData({ ...formData, endTime: date })}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={formData.startTime}
                className="input"
                required
                disabled
              />
            </div>

            <div className="form-group">
              <label>Meeting Location (optional)</label>
              <input
                type="text"
                name="meetingLocation"
                value={formData.meetingLocation}
                onChange={handleChange}
                className="input"
                placeholder="Enter location or leave blank for virtual"
              />
            </div>

            <div className="form-group">
              <label>Notes (optional)</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="input"
                rows="4"
                placeholder="Any special requests or information..."
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={createBookingMutation.isLoading}
            >
              {createBookingMutation.isLoading ? 'Creating Booking...' : 'Create Booking Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Booking;



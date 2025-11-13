const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const moment = require('moment');

const router = express.Router();

// Create booking (Client)
router.post('/', authenticate, authorize('client'), [
  body('providerId').isUUID(),
  body('meetingType').isIn(['talk', 'activities', 'both', 'virtual']),
  body('startTime').isISO8601(),
  body('endTime').isISO8601(),
  body('durationMinutes').isInt({ min: 15 }),
  body('meetingLocation').optional().trim(),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      providerId,
      meetingType,
      startTime,
      endTime,
      durationMinutes,
      meetingLocation,
      meetingLocationLat,
      meetingLocationLng,
      notes
    } = req.body;

    // Check if provider exists and is active
    const providerResult = await pool.query(
      `SELECT u.id, u.is_active, p.is_verified, pp.price_per_hour
       FROM users u
       JOIN profiles p ON u.id = p.user_id
       LEFT JOIN provider_pricing pp ON u.id = pp.provider_id AND pp.meeting_type = $1 AND pp.is_active = TRUE
       WHERE u.id = $2 AND u.role = 'provider'`,
      [meetingType, providerId]
    );

    if (providerResult.rows.length === 0) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const provider = providerResult.rows[0];

    if (!provider.is_active) {
      return res.status(400).json({ message: 'Provider is not active' });
    }

    // Check if times are valid
    const start = moment(startTime);
    const end = moment(endTime);

    if (!start.isValid() || !end.isValid()) {
      return res.status(400).json({ message: 'Invalid date/time' });
    }

    if (end.isBefore(start)) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    // Check if provider is available at this time
    const dayOfWeek = start.day();
    const startTimeStr = start.format('HH:mm:ss');
    const endTimeStr = end.format('HH:mm:ss');

    const availabilityResult = await pool.query(
      `SELECT * FROM provider_availability
       WHERE provider_id = $1
       AND day_of_week = $2
       AND is_available = TRUE
       AND start_time <= $3
       AND end_time >= $4`,
      [providerId, dayOfWeek, startTimeStr, endTimeStr]
    );

    if (availabilityResult.rows.length === 0) {
      return res.status(400).json({ message: 'Provider is not available at this time' });
    }

    // Check for conflicts
    const conflictResult = await pool.query(
      `SELECT id FROM bookings
       WHERE provider_id = $1
       AND status IN ('pending', 'accepted')
       AND (
         (start_time <= $2 AND end_time > $2) OR
         (start_time < $3 AND end_time >= $3) OR
         (start_time >= $2 AND end_time <= $3)
       )`,
      [providerId, startTime, endTime]
    );

    if (conflictResult.rows.length > 0) {
      return res.status(400).json({ message: 'Time slot is already booked' });
    }

    // Calculate price
    const hours = durationMinutes / 60;
    const pricePerHour = provider.price_per_hour || 50; // Default price
    const price = pricePerHour * hours;
    const commissionRate = parseFloat(process.env.COMMISSION_RATE) || 0.15;
    const commissionAmount = price * commissionRate;
    const providerEarnings = price - commissionAmount;

    // Create booking
    const bookingResult = await pool.query(
      `INSERT INTO bookings (
        client_id, provider_id, meeting_type, meeting_location,
        meeting_location_lat, meeting_location_lng,
        start_time, end_time, duration_minutes,
        price, commission_rate, commission_amount, provider_earnings,
        status, payment_status, notes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'pending', 'pending', $14)
       RETURNING *`,
      [
        req.user.id, providerId, meetingType, meetingLocation,
        meetingLocationLat, meetingLocationLng,
        startTime, endTime, durationMinutes,
        price, commissionRate, commissionAmount, providerEarnings,
        notes
      ]
    );

    const booking = bookingResult.rows[0];

    // Create notification for provider
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'booking_request', 'New Booking Request', 'You have a new booking request', $2, 'booking')`,
      [providerId, booking.id]
    );

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  }
});

// Get user's bookings
router.get('/me', authenticate, [
  query('status').optional().isIn(['pending', 'accepted', 'rejected', 'cancelled', 'completed', 'disputed']),
  query('role').optional().isIn(['client', 'provider'])
], async (req, res) => {
  try {
    const { status, role = req.user.role } = req.query;
    let queryStr, params;

    if (role === 'client') {
      queryStr = `
        SELECT b.*, p.first_name, p.last_name, p.profile_picture_url, p.average_rating
        FROM bookings b
        JOIN profiles p ON b.provider_id = p.user_id
        WHERE b.client_id = $1
      `;
      params = [req.user.id];
    } else {
      queryStr = `
        SELECT b.*, p.first_name, p.last_name, p.profile_picture_url, p.average_rating
        FROM bookings b
        JOIN profiles p ON b.client_id = p.user_id
        WHERE b.provider_id = $1
      `;
      params = [req.user.id];
    }

    if (status) {
      queryStr += ` AND b.status = $${params.length + 1}`;
      params.push(status);
    }

    queryStr += ' ORDER BY b.start_time DESC';

    const result = await pool.query(queryStr, params);

    res.json({ bookings: result.rows });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Failed to get bookings' });
  }
});

// Get booking by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT b.*,
       cp.first_name as client_first_name, cp.last_name as client_last_name,
       cp.profile_picture_url as client_picture,
       pp.first_name as provider_first_name, pp.last_name as provider_last_name,
       pp.profile_picture_url as provider_picture
       FROM bookings b
       JOIN profiles cp ON b.client_id = cp.user_id
       JOIN profiles pp ON b.provider_id = pp.user_id
       WHERE b.id = $1 AND (b.client_id = $2 OR b.provider_id = $2)`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ booking: result.rows[0] });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Failed to get booking' });
  }
});

// Accept booking (Provider)
router.post('/:id/accept', authenticate, authorize('provider'), async (req, res) => {
  try {
    const { id } = req.params;

    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND provider_id = $2 AND status = $3',
      [id, req.user.id, 'pending']
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found or cannot be accepted' });
    }

    const booking = bookingResult.rows[0];

    // Update booking status
    await pool.query(
      'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['accepted', id]
    );

    // Create notification for client
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'booking_accepted', 'Booking Accepted', 'Your booking has been accepted', $2, 'booking')`,
      [booking.client_id, id]
    );

    res.json({ message: 'Booking accepted successfully' });
  } catch (error) {
    console.error('Accept booking error:', error);
    res.status(500).json({ message: 'Failed to accept booking' });
  }
});

// Reject booking (Provider)
router.post('/:id/reject', authenticate, authorize('provider'), [
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND provider_id = $2 AND status = $3',
      [id, req.user.id, 'pending']
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found or cannot be rejected' });
    }

    const booking = bookingResult.rows[0];

    // Update booking status
    await pool.query(
      'UPDATE bookings SET status = $1, cancellation_reason = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      ['rejected', reason, id]
    );

    // Create notification for client
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'booking_rejected', 'Booking Rejected', 'Your booking has been rejected', $2, 'booking')`,
      [booking.client_id, id]
    );

    res.json({ message: 'Booking rejected successfully' });
  } catch (error) {
    console.error('Reject booking error:', error);
    res.status(500).json({ message: 'Failed to reject booking' });
  }
});

// Cancel booking
router.post('/:id/cancel', authenticate, [
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND (client_id = $2 OR provider_id = $2)',
      [id, req.user.id]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }

    // Update booking status
    await pool.query(
      `UPDATE bookings 
       SET status = $1, cancelled_at = CURRENT_TIMESTAMP, 
       cancellation_reason = $2, cancelled_by = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4`,
      ['cancelled', reason, req.user.id, id]
    );

    // Create notification
    const notifyUserId = booking.client_id === req.user.id ? booking.provider_id : booking.client_id;
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'booking_cancelled', 'Booking Cancelled', 'A booking has been cancelled', $2, 'booking')`,
      [notifyUserId, id]
    );

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
});

// Complete booking
router.post('/:id/complete', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND (client_id = $2 OR provider_id = $2)',
      [id, req.user.id]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    if (booking.status !== 'accepted') {
      return res.status(400).json({ message: 'Booking cannot be completed' });
    }

    // Update booking status
    await pool.query(
      'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['completed', id]
    );

    // Create notification
    const notifyUserId = booking.client_id === req.user.id ? booking.provider_id : booking.client_id;
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'booking_completed', 'Booking Completed', 'A booking has been completed', $2, 'booking')`,
      [notifyUserId, id]
    );

    res.json({ message: 'Booking completed successfully' });
  } catch (error) {
    console.error('Complete booking error:', error);
    res.status(500).json({ message: 'Failed to complete booking' });
  }
});

module.exports = router;



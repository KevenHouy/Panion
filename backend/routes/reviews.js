const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Create review (after booking completion)
router.post('/', authenticate, [
  body('bookingId').isUUID(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId, rating, comment } = req.body;

    // Check if booking exists and is completed
    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND status = $2',
      [bookingId, 'completed']
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found or not completed' });
    }

    const booking = bookingResult.rows[0];

    // Check if user is part of this booking
    if (booking.client_id !== req.user.id && booking.provider_id !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Determine reviewer and reviewee
    const reviewerId = req.user.id;
    const revieweeId = booking.client_id === req.user.id ? booking.provider_id : booking.client_id;

    // Check if review already exists
    const existingReview = await pool.query(
      'SELECT id FROM reviews WHERE booking_id = $1 AND reviewer_id = $2',
      [bookingId, reviewerId]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ message: 'Review already exists' });
    }

    // Create review
    const reviewResult = await pool.query(
      `INSERT INTO reviews (booking_id, reviewer_id, reviewee_id, rating, comment, is_verified)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING *`,
      [bookingId, reviewerId, revieweeId, rating, comment]
    );

    const review = reviewResult.rows[0];

    // Create notification for reviewee
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
       VALUES ($1, 'new_review', 'New Review', 'You have received a new review', $2, 'review')`,
      [revieweeId, review.id]
    );

    res.status(201).json({
      message: 'Review created successfully',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
});

// Get reviews for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT r.*, p.first_name, p.last_name, p.profile_picture_url
       FROM reviews r
       JOIN profiles p ON r.reviewer_id = p.user_id
       WHERE r.reviewee_id = $1 AND r.reported = FALSE
       ORDER BY r.created_at DESC`,
      [userId]
    );

    res.json({ reviews: result.rows });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Failed to get reviews' });
  }
});

// Get review by booking ID
router.get('/booking/:bookingId', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const result = await pool.query(
      `SELECT r.*, p.first_name, p.last_name, p.profile_picture_url
       FROM reviews r
       JOIN profiles p ON r.reviewer_id = p.user_id
       WHERE r.booking_id = $1`,
      [bookingId]
    );

    res.json({ reviews: result.rows });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ message: 'Failed to get review' });
  }
});

// Report review
router.post('/:id/report', authenticate, [
  body('reason').trim().notEmpty()
], async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Check if review exists
    const reviewResult = await pool.query(
      'SELECT * FROM reviews WHERE id = $1',
      [id]
    );

    if (reviewResult.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Mark review as reported
    await pool.query(
      'UPDATE reviews SET reported = TRUE WHERE id = $1',
      [id]
    );

    // Create report record
    await pool.query(
      `INSERT INTO reports (reporter_id, reported_user_id, report_type, description, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [req.user.id, reviewResult.rows[0].reviewer_id, 'spam', reason]
    );

    res.json({ message: 'Review reported successfully' });
  } catch (error) {
    console.error('Report review error:', error);
    res.status(500).json({ message: 'Failed to report review' });
  }
});

module.exports = router;



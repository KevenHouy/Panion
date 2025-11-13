const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate, authorize, requireVerification } = require('../middleware/auth');

const router = express.Router();

// Get profile by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        p.id, p.user_id, p.first_name, p.last_name, p.age, p.location,
        p.profile_picture_url, p.bio, p.mbti_type, p.horoscope, p.primary_type, p.sub_types,
        p.meeting_types, p.interests, p.average_rating, p.total_reviews, p.is_verified,
        p.verification_status, u.email
       FROM profiles p
       JOIN users u ON p.user_id = u.id
       WHERE p.user_id = $1 AND u.is_active = TRUE`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({ profile: result.rows[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to get profile' });
  }
});

// Get current user's profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.email, u.role, u.is_verified
       FROM profiles p
       JOIN users u ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({ profile: result.rows[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to get profile' });
  }
});

// Update profile
router.put('/me', authenticate, [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('age').optional().isInt({ min: 18 }),
  body('location').optional().trim(),
  body('bio').optional().trim(),
  body('mbtiType').optional().isIn(['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP']),
  body('horoscope').optional().isIn(['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']),
  body('primaryType').optional().trim(),
  body('subTypes').optional().isArray(),
  body('meetingTypes').optional().isArray(),
  body('interests').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      firstName, lastName, age, location, bio, mbtiType, horoscope,
      primaryType, subTypes, meetingTypes, interests, latitude, longitude
    } = req.body;

    const updateFields = [];
    const values = [];
    let paramCount = 1;

    if (firstName) {
      updateFields.push(`first_name = $${paramCount++}`);
      values.push(firstName);
    }
    if (lastName) {
      updateFields.push(`last_name = $${paramCount++}`);
      values.push(lastName);
    }
    if (age) {
      updateFields.push(`age = $${paramCount++}`);
      values.push(age);
    }
    if (location) {
      updateFields.push(`location = $${paramCount++}`);
      values.push(location);
    }
    if (latitude !== undefined) {
      updateFields.push(`latitude = $${paramCount++}`);
      values.push(latitude);
    }
    if (longitude !== undefined) {
      updateFields.push(`longitude = $${paramCount++}`);
      values.push(longitude);
    }
    if (bio !== undefined) {
      updateFields.push(`bio = $${paramCount++}`);
      values.push(bio);
    }
    if (mbtiType !== undefined) {
      updateFields.push(`mbti_type = $${paramCount++}`);
      values.push(mbtiType || null);
    }
    if (horoscope !== undefined) {
      updateFields.push(`horoscope = $${paramCount++}`);
      values.push(horoscope || null);
    }
    if (primaryType !== undefined) {
      updateFields.push(`primary_type = $${paramCount++}`);
      values.push(primaryType || null);
    }
    if (subTypes !== undefined) {
      updateFields.push(`sub_types = $${paramCount++}`);
      values.push(subTypes || []);
    }
    if (meetingTypes) {
      updateFields.push(`meeting_types = $${paramCount++}`);
      values.push(meetingTypes);
    }
    if (interests) {
      updateFields.push(`interests = $${paramCount++}`);
      values.push(interests);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(req.user.id);

    const query = `
      UPDATE profiles
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    res.json({ profile: result.rows[0], message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Upload profile picture
router.post('/me/picture', authenticate, async (req, res) => {
  try {
    // In production, use multer to handle file uploads
    const { pictureUrl } = req.body;

    await pool.query(
      'UPDATE profiles SET profile_picture_url = $1 WHERE user_id = $2',
      [pictureUrl, req.user.id]
    );

    res.json({ message: 'Profile picture updated successfully' });
  } catch (error) {
    console.error('Upload picture error:', error);
    res.status(500).json({ message: 'Failed to upload picture' });
  }
});

// Get provider availability
router.get('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM provider_availability WHERE provider_id = $1 AND is_available = TRUE ORDER BY day_of_week, start_time',
      [id]
    );

    res.json({ availability: result.rows });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Failed to get availability' });
  }
});

// Set provider availability
router.post('/me/availability', authenticate, authorize('provider'), [
  body('availability').isArray().notEmpty(),
  body('availability.*.dayOfWeek').isInt({ min: 0, max: 6 }),
  body('availability.*.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('availability.*.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { availability } = req.body;

    // Delete existing availability
    await pool.query(
      'DELETE FROM provider_availability WHERE provider_id = $1',
      [req.user.id]
    );

    // Insert new availability
    for (const slot of availability) {
      await pool.query(
        `INSERT INTO provider_availability (provider_id, day_of_week, start_time, end_time, timezone)
         VALUES ($1, $2, $3, $4, $5)`,
        [req.user.id, slot.dayOfWeek, slot.startTime, slot.endTime, slot.timezone || 'UTC']
      );
    }

    res.json({ message: 'Availability updated successfully' });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ message: 'Failed to set availability' });
  }
});

// Set provider pricing
router.post('/me/pricing', authenticate, authorize('provider'), [
  body('pricing').isArray().notEmpty(),
  body('pricing.*.meetingType').isIn(['talk', 'activities', 'both', 'virtual']),
  body('pricing.*.pricePerHour').isFloat({ min: 0 }),
  body('pricing.*.minimumDurationMinutes').optional().isInt({ min: 15 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { pricing } = req.body;

    // Insert or update pricing
    for (const price of pricing) {
      await pool.query(
        `INSERT INTO provider_pricing (provider_id, meeting_type, price_per_hour, minimum_duration_minutes, is_active)
         VALUES ($1, $2, $3, $4, TRUE)
         ON CONFLICT (provider_id, meeting_type)
         DO UPDATE SET price_per_hour = $3, minimum_duration_minutes = $4, updated_at = CURRENT_TIMESTAMP`,
        [req.user.id, price.meetingType, price.pricePerHour, price.minimumDurationMinutes || 60]
      );
    }

    res.json({ message: 'Pricing updated successfully' });
  } catch (error) {
    console.error('Set pricing error:', error);
    res.status(500).json({ message: 'Failed to set pricing' });
  }
});

module.exports = router;



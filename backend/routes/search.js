const express = require('express');
const { query, validationResult } = require('express-validator');
const { pool } = require('../config/database');

const router = express.Router();

// Search providers
router.get('/providers', [
  query('mbtiType').optional().isIn(['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP']),
  query('meetingType').optional().isIn(['talk', 'activities', 'both', 'virtual']),
  query('minRating').optional().isFloat({ min: 0, max: 5 }),
  query('latitude').optional().isFloat(),
  query('longitude').optional().isFloat(),
  query('radius').optional().isInt({ min: 1 }), // in kilometers
  query('interests').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      mbtiType,
      meetingType,
      minRating = 0,
      latitude,
      longitude,
      radius = 50, // default 50km
      interests,
      page = 1,
      limit = 20
    } = req.query;

    const offset = (page - 1) * limit;

    // Build query
    let queryStr = `
      SELECT p.*, u.email, u.is_verified as user_verified
      FROM profiles p
      JOIN users u ON p.user_id = u.id
      WHERE u.role = 'provider' AND u.is_active = TRUE
    `;

    const params = [];
    let paramCount = 1;

    // Filter by MBTI type
    if (mbtiType) {
      queryStr += ` AND p.mbti_type = $${paramCount++}`;
      params.push(mbtiType);
    }

    // Filter by meeting type
    if (meetingType) {
      queryStr += ` AND ($${paramCount++} = ANY(p.meeting_types) OR 'both' = ANY(p.meeting_types))`;
      params.push(meetingType);
    }

    // Filter by minimum rating
    if (minRating > 0) {
      queryStr += ` AND p.average_rating >= $${paramCount++}`;
      params.push(minRating);
    }

    // Filter by location (using Haversine formula)
    if (latitude && longitude) {
      queryStr += ` AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($${paramCount++})) * cos(radians(p.latitude)) *
            cos(radians(p.longitude) - radians($${paramCount++})) +
            sin(radians($${paramCount})) * sin(radians(p.latitude))
          )
        ) <= $${paramCount + 1}`;
      params.push(parseFloat(latitude), parseFloat(longitude), parseFloat(latitude), parseFloat(radius));
      paramCount += 3;
    }

    // Filter by interests
    if (interests) {
      const interestArray = interests.split(',').map(i => i.trim());
      queryStr += ` AND p.interests && $${paramCount++}::text[]`;
      params.push(interestArray);
    }

    // Order by rating and distance if location provided
    if (latitude && longitude) {
      queryStr += `
        ORDER BY (
          6371 * acos(
            cos(radians($${paramCount++})) * cos(radians(p.latitude)) *
            cos(radians(p.longitude) - radians($${paramCount++})) +
            sin(radians($${paramCount - 2})) * sin(radians(p.latitude))
          )
        ), p.average_rating DESC
      `;
      params.push(parseFloat(latitude), parseFloat(longitude));
    } else {
      queryStr += ` ORDER BY p.average_rating DESC, p.total_reviews DESC`;
    }

    // Add pagination
    queryStr += ` LIMIT $${paramCount++} OFFSET $${paramCount++}`;
    params.push(parseInt(limit), offset);

    // Execute query
    const result = await pool.query(queryStr, params);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM profiles p
      JOIN users u ON p.user_id = u.id
      WHERE u.role = 'provider' AND u.is_active = TRUE
    `;

    const countParams = [];
    let countParamCount = 1;

    if (mbtiType) {
      countQuery += ` AND p.mbti_type = $${countParamCount++}`;
      countParams.push(mbtiType);
    }

    if (meetingType) {
      countQuery += ` AND ($${countParamCount++} = ANY(p.meeting_types) OR 'both' = ANY(p.meeting_types))`;
      countParams.push(meetingType);
    }

    if (minRating > 0) {
      countQuery += ` AND p.average_rating >= $${countParamCount++}`;
      countParams.push(minRating);
    }

    if (latitude && longitude) {
      countQuery += ` AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($${countParamCount++})) * cos(radians(p.latitude)) *
            cos(radians(p.longitude) - radians($${countParamCount++})) +
            sin(radians($${countParamCount})) * sin(radians(p.latitude))
          )
        ) <= $${countParamCount + 1}`;
      countParams.push(parseFloat(latitude), parseFloat(longitude), parseFloat(latitude), parseFloat(radius));
      countParamCount += 3;
    }

    if (interests) {
      const interestArray = interests.split(',').map(i => i.trim());
      countQuery += ` AND p.interests && $${countParamCount++}::text[]`;
      countParams.push(interestArray);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.json({
      providers: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Search providers error:', error);
    res.status(500).json({ message: 'Failed to search providers' });
  }
});

module.exports = router;


const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// Register new user
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['client', 'provider']),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('age').optional().custom((value) => {
    if (!value || value === '' || value === null || value === undefined) return true;
    const age = parseInt(value);
    if (isNaN(age) || age < 18) {
      throw new Error('Age must be 18 or older');
    }
    return true;
  }),
  body('bio').optional().custom((value) => {
    if (!value || value === '' || value === null || value === undefined) return true;
    if (typeof value === 'string' && value.trim().length > 500) {
      throw new Error('Bio must be 500 characters or less');
    }
    return true;
  }),
  body('primaryType').optional().custom((value) => {
    if (!value || value === '' || value === null || value === undefined) return true;
    return true;
  }),
  body('subTypes').optional().isArray().withMessage('subTypes must be an array'),
  body('interests').optional().isArray().withMessage('interests must be an array'),
  body('mbtiType').optional().custom((value) => {
    if (!value || value === '' || value === null || value === undefined) return true;
    const validTypes = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
    if (!validTypes.includes(value)) {
      throw new Error('Invalid MBTI type');
    }
    return true;
  }),
  body('horoscope').optional().custom((value) => {
    if (!value || value === '' || value === null || value === undefined) return true;
    const validSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    if (!validSigns.includes(value)) {
      throw new Error('Invalid horoscope sign');
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(e => `${e.param}: ${e.msg}`).join(', ');
      return res.status(400).json({ 
        message: `Validation failed: ${errorMessages}`,
        errors: errors.array() 
      });
    }

    const { email, password, role, firstName, lastName, age, bio, primaryType, subTypes, interests, mbtiType, horoscope } = req.body;

    // Normalize empty strings to null for optional fields
    const normalizedAge = (age && age !== '' && !isNaN(age)) ? parseInt(age) : null;
    const normalizedBio = (bio && typeof bio === 'string' && bio.trim() !== '') ? bio.trim() : null;
    const normalizedPrimaryType = (primaryType && typeof primaryType === 'string' && primaryType.trim() !== '') ? primaryType.trim() : null;
    const normalizedSubTypes = (Array.isArray(subTypes) && subTypes.length > 0) ? subTypes : [];
    const normalizedInterests = (Array.isArray(interests) && interests.length > 0) ? interests : [];
    const normalizedMbtiType = (mbtiType && typeof mbtiType === 'string' && mbtiType.trim() !== '') ? mbtiType.trim() : null;
    const normalizedHoroscope = (horoscope && typeof horoscope === 'string' && horoscope.trim() !== '') ? horoscope.trim() : null;

    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, passwordHash, role]
    );

    const user = userResult.rows[0];

    // Create profile - handle case where horoscope column might not exist
    try {
      await pool.query(
        `INSERT INTO profiles (user_id, first_name, last_name, age, bio, primary_type, sub_types, interests, mbti_type, horoscope)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [user.id, firstName, lastName, normalizedAge, normalizedBio, normalizedPrimaryType, normalizedSubTypes, normalizedInterests, normalizedMbtiType, normalizedHoroscope]
      );
    } catch (dbError) {
      console.error('Database error when creating profile:', dbError);
      console.error('Error code:', dbError.code);
      console.error('Error message:', dbError.message);
      console.error('Error detail:', dbError.detail);
      
      // If any column doesn't exist, try progressive fallbacks
      if (dbError.code === '42703') {
        const missingColumn = dbError.message.match(/column "(\w+)" does not exist/)?.[1];
        console.warn(`Column "${missingColumn}" not found, attempting insert without it`);
        
        // Try without horoscope
        if (missingColumn === 'horoscope') {
          try {
            await pool.query(
              `INSERT INTO profiles (user_id, first_name, last_name, age, bio, primary_type, sub_types, interests, mbti_type)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
              [user.id, firstName, lastName, normalizedAge, normalizedBio, normalizedPrimaryType, normalizedSubTypes, normalizedInterests, normalizedMbtiType]
            );
            return; // Success, exit
          } catch (retryError) {
            console.error('Retry without horoscope failed:', retryError);
            // Continue to next fallback
          }
        }
        
        // Try without primary_type and sub_types
        if (missingColumn === 'primary_type' || missingColumn === 'sub_types') {
          try {
            await pool.query(
              `INSERT INTO profiles (user_id, first_name, last_name, age, bio, interests, mbti_type, horoscope)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [user.id, firstName, lastName, normalizedAge, normalizedBio, normalizedInterests, normalizedMbtiType, normalizedHoroscope]
            );
            return; // Success, exit
          } catch (retryError) {
            console.error('Retry without primary_type/sub_types failed:', retryError);
            // Continue to minimal insert
          }
        }
        
        // Last resort: minimal insert with only required fields
        try {
          await pool.query(
            `INSERT INTO profiles (user_id, first_name, last_name, age, bio)
             VALUES ($1, $2, $3, $4, $5)`,
            [user.id, firstName, lastName, normalizedAge || null, normalizedBio || null]
          );
          console.warn('Profile created with minimal fields due to missing columns');
          return; // Success, exit
        } catch (minimalError) {
          console.error('Minimal insert also failed:', minimalError);
          // Try with absolute minimum fields
          try {
            await pool.query(
              `INSERT INTO profiles (user_id, first_name, last_name)
               VALUES ($1, $2, $3)`,
              [user.id, firstName, lastName]
            );
            console.warn('Profile created with absolute minimum fields');
            return; // Success, exit
          } catch (absoluteMinError) {
            console.error('Absolute minimum insert failed:', absoluteMinError);
            throw dbError; // Re-throw original error
          }
        }
      } else {
        throw dbError;
      }
    }

    // Check if JWT_SECRET is set before generating token
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set in environment variables');
      return res.status(500).json({ 
        message: 'Server configuration error: JWT_SECRET is not set. Please check your .env file.',
        error: 'JWT_SECRET environment variable is missing'
      });
    }

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Provide more detailed error messages
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (error.code === '23503') { // Foreign key constraint violation
      return res.status(400).json({ message: 'Invalid data provided' });
    }
    if (error.code === '42P01') { // Table does not exist
      return res.status(500).json({ 
        message: 'Database table not found. Please run database migrations.',
        error: error.message,
        code: error.code
      });
    }
    if (error.code === '42703') { // Column does not exist
      return res.status(500).json({ 
        message: 'Database column not found. Please update your database schema.',
        error: error.message,
        code: error.code,
        hint: 'The horoscope, primary_type, or sub_types columns might be missing. Run the schema.sql file to create them.'
      });
    }
    if (error.code === '28P01') { // Invalid password
      return res.status(500).json({ 
        message: 'Database authentication failed. Please check your database credentials.',
        error: error.message
      });
    }
    if (error.code === 'ECONNREFUSED') { // Connection refused
      return res.status(500).json({ 
        message: 'Cannot connect to database. Please ensure PostgreSQL is running.',
        error: error.message
      });
    }
    if (error.message && (error.message.includes('JWT_SECRET') || error.message.includes('secret'))) {
      return res.status(500).json({ 
        message: 'Server configuration error: JWT_SECRET is not set. Please check your .env file.',
        error: error.message,
        hint: 'Create a .env file in the backend directory with JWT_SECRET=your_secret_key'
      });
    }
    
    // Return detailed error in development, generic in production
    const isDevelopment = process.env.NODE_ENV !== 'production';
    res.status(500).json({ 
      message: error.message || 'Registration failed',
      error: isDevelopment ? error.message : 'Internal server error',
      code: error.code || 'UNKNOWN_ERROR',
      detail: isDevelopment && error.detail ? error.detail : undefined,
      hint: isDevelopment && error.code === '42703' ? 'Database column missing. Run schema.sql to update your database.' : undefined,
      stack: isDevelopment ? error.stack : undefined
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const userResult = await pool.query(
      'SELECT id, email, password_hash, role, is_active, is_verified FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    if (!user.is_active) {
      return res.status(401).json({ message: 'Account is inactive' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.is_verified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  try {
    const profileResult = await pool.query(
      `SELECT p.*, u.email, u.role, u.is_verified
       FROM profiles p
       JOIN users u ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({ user: profileResult.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Failed to get user' });
  }
});

// Forgot password
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const { email } = req.body;

    // Generate reset token
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await pool.query(
      'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE email = $3',
      [resetToken, resetExpires, email]
    );

    // In production, send email with reset link
    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Failed to process request' });
  }
});

// Reset password
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
], async (req, res) => {
  try {
    const { token, password } = req.body;

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user with valid token
    const userResult = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND reset_password_token = $2 AND reset_password_expires > NOW()',
      [decoded.email, token]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(password, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password_hash = $1, reset_password_token = NULL, reset_password_expires = NULL WHERE id = $2',
      [passwordHash, userResult.rows[0].id]
    );

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Failed to reset password' });
  }
});

module.exports = router;



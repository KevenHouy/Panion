const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { google } = require('googleapis');

const router = express.Router();

// OAuth2 client setup
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Initialize Google Calendar integration
router.get('/auth/google', authenticate, (req, res) => {
  const scopes = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events'
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    state: req.user.id // Pass user ID in state
  });

  res.json({ authUrl: url });
});

// Handle Google OAuth callback
router.get('/auth/google/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    const userId = state;

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Store tokens in database (in production, encrypt these)
    await pool.query(
      `UPDATE profiles SET google_calendar_tokens = $1 WHERE user_id = $2`,
      [JSON.stringify(tokens), userId]
    );

    res.json({ message: 'Google Calendar connected successfully' });
  } catch (error) {
    console.error('Google OAuth error:', error);
    res.status(500).json({ message: 'Failed to connect Google Calendar' });
  }
});

// Create calendar event for booking
router.post('/event', authenticate, [
  body('bookingId').isUUID()
], async (req, res) => {
  try {
    const { bookingId } = req.body;

    // Get booking details
    const bookingResult = await pool.query(
      `SELECT b.*, 
       cp.first_name as client_first_name, cp.last_name as client_last_name, cp.email as client_email,
       pp.first_name as provider_first_name, pp.last_name as provider_last_name, pp.email as provider_email
       FROM bookings b
       JOIN profiles cp ON b.client_id = cp.user_id
       JOIN users cu ON b.client_id = cu.id
       JOIN profiles pp ON b.provider_id = pp.user_id
       JOIN users pu ON b.provider_id = pu.id
       WHERE b.id = $1 AND (b.client_id = $2 OR b.provider_id = $2)`,
      [bookingId, req.user.id]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    // Get user's Google Calendar tokens
    const profileResult = await pool.query(
      'SELECT google_calendar_tokens FROM profiles WHERE user_id = $1',
      [req.user.id]
    );

    if (profileResult.rows.length === 0 || !profileResult.rows[0].google_calendar_tokens) {
      return res.status(400).json({ message: 'Google Calendar not connected' });
    }

    const tokens = JSON.parse(profileResult.rows[0].google_calendar_tokens);
    oauth2Client.setCredentials(tokens);

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Create event
    const event = {
      summary: `Panion: ${booking.meeting_type} with ${req.user.role === 'client' ? booking.provider_first_name : booking.client_first_name}`,
      description: `Booking ID: ${booking.id}\nMeeting Type: ${booking.meeting_type}\n${booking.notes || ''}`,
      start: {
        dateTime: booking.start_time.toISOString(),
        timeZone: 'UTC'
      },
      end: {
        dateTime: booking.end_time.toISOString(),
        timeZone: 'UTC'
      },
      location: booking.meeting_location || 'Virtual',
      attendees: [
        { email: req.user.role === 'client' ? booking.provider_email : booking.client_email }
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 day before
          { method: 'popup', minutes: 60 } // 1 hour before
        ]
      }
    };

    const createdEvent = await calendar.events.insert({
      calendarId: 'primary',
      resource: event
    });

    // Update booking with calendar event ID
    await pool.query(
      'UPDATE bookings SET google_calendar_event_id = $1 WHERE id = $2',
      [createdEvent.data.id, bookingId]
    );

    res.json({
      message: 'Calendar event created successfully',
      eventId: createdEvent.data.id,
      event: createdEvent.data
    });
  } catch (error) {
    console.error('Create calendar event error:', error);
    res.status(500).json({ message: 'Failed to create calendar event' });
  }
});

// Sync booking to calendar
router.post('/sync/:bookingId', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.params;

    // Check if booking has calendar event
    const bookingResult = await pool.query(
      'SELECT google_calendar_event_id FROM bookings WHERE id = $1',
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    if (booking.google_calendar_event_id) {
      return res.json({ message: 'Booking already synced to calendar' });
    }

    // Create event (reuse the event creation logic)
    // This would call the same logic as POST /event
    res.json({ message: 'Use POST /api/calendar/event to create calendar event' });
  } catch (error) {
    console.error('Sync calendar error:', error);
    res.status(500).json({ message: 'Failed to sync calendar' });
  }
});

// Delete calendar event
router.delete('/event/:eventId', authenticate, async (req, res) => {
  try {
    const { eventId } = req.params;

    // Get user's Google Calendar tokens
    const profileResult = await pool.query(
      'SELECT google_calendar_tokens FROM profiles WHERE user_id = $1',
      [req.user.id]
    );

    if (profileResult.rows.length === 0 || !profileResult.rows[0].google_calendar_tokens) {
      return res.status(400).json({ message: 'Google Calendar not connected' });
    }

    const tokens = JSON.parse(profileResult.rows[0].google_calendar_tokens);
    oauth2Client.setCredentials(tokens);

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Delete event
    await calendar.events.delete({
      calendarId: 'primary',
      eventId: eventId
    });

    // Update booking to remove calendar event ID
    await pool.query(
      'UPDATE bookings SET google_calendar_event_id = NULL WHERE google_calendar_event_id = $1',
      [eventId]
    );

    res.json({ message: 'Calendar event deleted successfully' });
  } catch (error) {
    console.error('Delete calendar event error:', error);
    res.status(500).json({ message: 'Failed to delete calendar event' });
  }
});

// Get upcoming events
router.get('/events', authenticate, async (req, res) => {
  try {
    // Get user's Google Calendar tokens
    const profileResult = await pool.query(
      'SELECT google_calendar_tokens FROM profiles WHERE user_id = $1',
      [req.user.id]
    );

    if (profileResult.rows.length === 0 || !profileResult.rows[0].google_calendar_tokens) {
      return res.status(400).json({ message: 'Google Calendar not connected' });
    }

    const tokens = JSON.parse(profileResult.rows[0].google_calendar_tokens);
    oauth2Client.setCredentials(tokens);

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Get upcoming events
    const events = await calendar.events.list({
      calendarId: 'primary',
      timeMin: new Date().toISOString(),
      maxResults: 10,
      singleEvents: true,
      orderBy: 'startTime'
    });

    res.json({ events: events.data.items });
  } catch (error) {
    console.error('Get calendar events error:', error);
    res.status(500).json({ message: 'Failed to get calendar events' });
  }
});

module.exports = router;



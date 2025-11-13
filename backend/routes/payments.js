const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const router = express.Router();

// Create payment intent (Client)
router.post('/create-intent', authenticate, authorize('client'), [
  body('bookingId').isUUID()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId } = req.body;

    // Get booking details
    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND client_id = $2 AND status = $3',
      [bookingId, req.user.id, 'accepted']
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found or not accepted' });
    }

    const booking = bookingResult.rows[0];

    if (booking.payment_status === 'paid') {
      return res.status(400).json({ message: 'Booking already paid' });
    }

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(booking.price * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        bookingId: booking.id,
        clientId: booking.client_id,
        providerId: booking.provider_id
      }
    });

    // Update booking with payment intent ID
    await pool.query(
      'UPDATE bookings SET payment_intent_id = $1 WHERE id = $2',
      [paymentIntent.id, bookingId]
    );

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ message: 'Failed to create payment intent' });
  }
});

// Confirm payment (webhook or after payment)
router.post('/confirm', authenticate, [
  body('bookingId').isUUID(),
  body('paymentIntentId').notEmpty()
], async (req, res) => {
  try {
    const { bookingId, paymentIntentId } = req.body;

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    // Get booking
    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND payment_intent_id = $2',
      [bookingId, paymentIntentId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    // Update booking payment status
    await pool.query(
      'UPDATE bookings SET payment_status = $1 WHERE id = $2',
      ['paid', bookingId]
    );

    // Create payment record
    await pool.query(
      `INSERT INTO payments (
        booking_id, client_id, provider_id, amount,
        commission_amount, provider_earnings,
        stripe_payment_intent_id, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'completed')`,
      [
        bookingId, booking.client_id, booking.provider_id,
        booking.price, booking.commission_amount, booking.provider_earnings,
        paymentIntentId
      ]
    );

    // Transfer to provider (if Stripe Connect is set up)
    if (booking.stripe_account_id) {
      try {
        const transfer = await stripe.transfers.create({
          amount: Math.round(booking.provider_earnings * 100),
          currency: 'usd',
          destination: booking.stripe_account_id,
          metadata: {
            bookingId: booking.id
          }
        });

        await pool.query(
          'UPDATE payments SET stripe_transfer_id = $1 WHERE booking_id = $2',
          [transfer.id, bookingId]
        );
      } catch (transferError) {
        console.error('Transfer error:', transferError);
        // Log error but don't fail the payment
      }
    }

    res.json({ message: 'Payment confirmed successfully' });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ message: 'Failed to confirm payment' });
  }
});

// Stripe webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      
      // Update booking payment status
      await pool.query(
        'UPDATE bookings SET payment_status = $1 WHERE payment_intent_id = $2',
        ['paid', paymentIntent.id]
      );

      // Create payment record
      const bookingResult = await pool.query(
        'SELECT * FROM bookings WHERE payment_intent_id = $1',
        [paymentIntent.id]
      );

      if (bookingResult.rows.length > 0) {
        const booking = bookingResult.rows[0];
        await pool.query(
          `INSERT INTO payments (
            booking_id, client_id, provider_id, amount,
            commission_amount, provider_earnings,
            stripe_payment_intent_id, status
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'completed')`,
          [
            booking.id, booking.client_id, booking.provider_id,
            booking.price, booking.commission_amount, booking.provider_earnings,
            paymentIntent.id
          ]
        );
      }
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      await pool.query(
        'UPDATE bookings SET payment_status = $1 WHERE payment_intent_id = $2',
        ['failed', failedPayment.id]
      );
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Get payment history
router.get('/me', authenticate, async (req, res) => {
  try {
    const role = req.user.role;
    let queryStr, params;

    if (role === 'client') {
      queryStr = `
        SELECT p.*, b.start_time, b.end_time, pr.first_name, pr.last_name
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        JOIN profiles pr ON p.provider_id = pr.user_id
        WHERE p.client_id = $1
        ORDER BY p.created_at DESC
      `;
    } else {
      queryStr = `
        SELECT p.*, b.start_time, b.end_time, pr.first_name, pr.last_name
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        JOIN profiles pr ON p.client_id = pr.user_id
        WHERE p.provider_id = $1
        ORDER BY p.created_at DESC
      `;
    }

    params = [req.user.id];

    const result = await pool.query(queryStr, params);

    res.json({ payments: result.rows });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Failed to get payments' });
  }
});

// Refund payment
router.post('/refund', authenticate, authorize('admin'), [
  body('paymentId').isUUID(),
  body('reason').trim().notEmpty()
], async (req, res) => {
  try {
    const { paymentId, reason } = req.body;

    const paymentResult = await pool.query(
      'SELECT * FROM payments WHERE id = $1',
      [paymentId]
    );

    if (paymentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const payment = paymentResult.rows[0];

    if (payment.status !== 'completed') {
      return res.status(400).json({ message: 'Payment cannot be refunded' });
    }

    // Process refund through Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      amount: Math.round(payment.amount * 100),
      reason: 'requested_by_customer'
    });

    // Update payment status
    await pool.query(
      'UPDATE payments SET status = $1, refund_amount = $2, refund_reason = $3 WHERE id = $4',
      ['refunded', payment.amount, reason, paymentId]
    );

    // Update booking payment status
    await pool.query(
      'UPDATE bookings SET payment_status = $1 WHERE id = $2',
      ['refunded', payment.booking_id]
    );

    res.json({ message: 'Refund processed successfully', refund });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ message: 'Failed to process refund' });
  }
});

module.exports = router;



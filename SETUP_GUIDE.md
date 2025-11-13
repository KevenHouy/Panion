# Panion Setup Guide

This guide will help you set up the Panion application from scratch.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
3. **Git** - [Download](https://git-scm.com/)
4. **Stripe Account** - [Sign up](https://stripe.com/)
5. **Google Cloud Account** (for Calendar API) - [Sign up](https://cloud.google.com/)

## Step 1: Clone the Repository

```bash
git clone https://github.com/KevenHouy/Panion.git
cd Panion
```

## Step 2: Set Up PostgreSQL Database

1. **Create the database:**
   ```bash
   createdb panion_db
   ```

2. **Run the schema:**
   ```bash
   psql -U postgres -d panion_db -f backend/database/schema.sql
   ```

3. **Verify the database:**
   ```bash
   psql -U postgres -d panion_db -c "\dt"
   ```

## Step 3: Set Up Backend

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```

4. **Update `.env` with your configuration:**
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=panion_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key_change_in_production
   JWT_EXPIRES_IN=7d
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   APP_URL=http://localhost:3000
   FRONTEND_URL=http://localhost:3001
   COMMISSION_RATE=0.15
   ```

5. **Start the backend server:**
   ```bash
   npm run dev
   ```

   The backend should now be running on `http://localhost:3000`

## Step 4: Set Up Frontend

1. **Navigate to frontend directory (in a new terminal):**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```env
   REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```

4. **Start the frontend server:**
   ```bash
   npm run dev
   ```

   The frontend should now be running on `http://localhost:3001`

## Step 5: Configure Stripe

1. **Create a Stripe account:**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com/)
   - Get your API keys from the Developers section

2. **Set up webhooks:**
   - Go to Webhooks in Stripe Dashboard
   - Add endpoint: `http://localhost:3000/api/payments/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the webhook secret

3. **Update `.env` with Stripe keys:**
   ```env
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## Step 6: Configure Google Calendar API

1. **Create a Google Cloud project:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project

2. **Enable Calendar API:**
   - Go to APIs & Services > Library
   - Search for "Google Calendar API"
   - Click Enable

3. **Create OAuth 2.0 credentials:**
   - Go to APIs & Services > Credentials
   - Create OAuth 2.0 Client ID
   - Set redirect URI: `http://localhost:3000/api/auth/google/callback`
   - Copy Client ID and Client Secret

4. **Update `.env` with Google credentials:**
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   ```

## Step 7: Test the Application

1. **Open the application:**
   - Navigate to `http://localhost:3001`

2. **Register a new user:**
   - Click "Register"
   - Choose role (Client or Provider)
   - Fill in the form
   - Submit

3. **Create a provider profile:**
   - If you registered as a provider, complete your profile
   - Set availability
   - Set pricing

4. **Test booking:**
   - Register as a client
   - Browse providers
   - Create a booking
   - Test payment flow

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check database credentials in `.env`
- Verify database exists: `psql -U postgres -l`

### Backend Issues
- Check if port 3000 is available
- Verify all environment variables are set
- Check logs for errors

### Frontend Issues
- Clear browser cache
- Check if port 3001 is available
- Verify API endpoints are correct

### Stripe Issues
- Verify API keys are correct
- Check webhook configuration
- Test with Stripe test cards

### Google Calendar Issues
- Verify OAuth credentials are correct
- Check redirect URI matches
- Verify Calendar API is enabled

## Next Steps

1. **Set up production environment:**
   - Use environment-specific `.env` files
   - Set up SSL certificates
   - Configure production database
   - Set up production Stripe account

2. **Deploy the application:**
   - Backend: Deploy to Heroku, AWS, or similar
   - Frontend: Deploy to Vercel, Netlify, or similar
   - Database: Use managed PostgreSQL service

3. **Configure monitoring:**
   - Set up error tracking (Sentry)
   - Set up analytics
   - Set up logging

4. **Legal compliance:**
   - Consult with lawyer
   - Set up terms of service
   - Set up privacy policy
   - Configure age verification
   - Set up GDPR compliance

## Support

If you encounter any issues, please:
1. Check the troubleshooting section
2. Review the logs
3. Create an issue on GitHub
4. Contact support

## Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Stripe Documentation](https://stripe.com/docs)
- [Google Calendar API Documentation](https://developers.google.com/calendar)
- [React Documentation](https://react.dev/)
- [Node.js Documentation](https://nodejs.org/docs/)



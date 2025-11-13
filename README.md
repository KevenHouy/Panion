# Panion - Rent a Friend Companion App

Panion is a "Rent a Friend" style companionship app that enables users to book friendly meetups with verified companions. The app emphasizes safety, transparency, and connection.

## 🚀 Quick Preview

**Want to see the app quickly?** Check out [PREVIEW_GUIDE.md](./PREVIEW_GUIDE.md) for quick preview options.

### Fastest Way to Preview (Frontend Only):

1. **Install Node.js** (if not installed): https://nodejs.org/
2. **Navigate to frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. **Open browser:** `http://localhost:3001`

**Note:** API calls won't work without the backend, but you can see the full UI!

### Full Stack Preview:

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for complete setup instructions.

## Features

### Core Functionality
- **User Roles**: Clients can book companions, providers can offer services
- **Profile System**: Comprehensive profiles with MBTI types, interests, and ratings
- **Browsing & Search**: Filter by personality type, meeting type, location, and interests
- **Booking System**: Schedule sessions with calendar integration
- **Review System**: Mandatory reviews after each session
- **Safety Features**: ID verification, report/block system, age verification
- **Payment Integration**: Stripe payment processing with commission tracking
- **Calendar Sync**: Google Calendar integration for scheduling

### Technical Stack

#### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **JWT** authentication
- **Stripe** for payments
- **Google Calendar API** for calendar integration
- **Socket.io** for real-time features (optional)

#### Frontend
- **React** with Vite
- **React Router** for navigation
- **React Query** for data fetching
- **Zustand** for state management
- **Stripe Elements** for payment processing
- **React Hook Form** for forms
- **Date-fns** for date manipulation

## Project Structure

```
Panion/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── profiles.js
│   │   ├── bookings.js
│   │   ├── reviews.js
│   │   ├── payments.js
│   │   ├── calendar.js
│   │   └── search.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── App.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the backend directory:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=panion_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

4. **Create database:**
   ```bash
   createdb panion_db
   ```

5. **Run database migrations:**
   ```bash
   psql -U postgres -d panion_db -f database/schema.sql
   ```

6. **Start the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Profiles
- `GET /api/profiles/:id` - Get profile by ID
- `GET /api/profiles/me` - Get current user's profile
- `PUT /api/profiles/me` - Update profile
- `POST /api/profiles/me/availability` - Set provider availability
- `POST /api/profiles/me/pricing` - Set provider pricing

### Bookings
- `POST /api/bookings` - Create booking (client)
- `GET /api/bookings/me` - Get user's bookings
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings/:id/accept` - Accept booking (provider)
- `POST /api/bookings/:id/reject` - Reject booking (provider)
- `POST /api/bookings/:id/cancel` - Cancel booking
- `POST /api/bookings/:id/complete` - Complete booking

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/user/:userId` - Get reviews for user
- `GET /api/reviews/booking/:bookingId` - Get reviews for booking

### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/confirm` - Confirm payment
- `POST /api/payments/webhook` - Stripe webhook handler
- `GET /api/payments/me` - Get payment history

### Search
- `GET /api/search/providers` - Search providers with filters

### Calendar
- `GET /api/calendar/auth/google` - Get Google Calendar auth URL
- `POST /api/calendar/event` - Create calendar event
- `GET /api/calendar/events` - Get upcoming events

## Database Schema

The database includes the following main tables:
- `users` - User accounts
- `profiles` - User profiles with extended information
- `provider_availability` - Provider availability schedule
- `bookings` - Booking records
- `reviews` - Review records
- `payments` - Payment records
- `reports` - User reports
- `blocks` - User blocks
- `notifications` - User notifications
- `provider_pricing` - Provider pricing information

See `backend/database/schema.sql` for complete schema.

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Rate limiting
- Input validation
- SQL injection prevention
- CORS configuration
- Helmet.js for security headers
- ID verification system
- Report and block functionality

## Legal Considerations

⚠️ **Important**: This app is designed for platonic companionship only. Legal consultation is recommended for:
- Escort service regulations
- Age verification requirements
- Privacy law compliance (GDPR, PIPEDA)
- Payment processing regulations
- Terms of service and user agreements

## Future Features

- In-app chat with moderation
- Group activities
- AI personality matching
- Background checks
- Mobile app (React Native)
- Video call integration
- Advanced analytics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, email support@panion.com or create an issue in the repository.

## Authors

- KevenHouy

## Acknowledgments

- Stripe for payment processing
- Google for Calendar API
- React community for excellent tools and libraries

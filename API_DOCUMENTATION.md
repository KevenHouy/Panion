# Panion API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "role": "client",
  "firstName": "John",
  "lastName": "Doe",
  "age": 25
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "client"
  }
}
```

#### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "client",
    "isVerified": true
  }
}
```

#### Get Current User
```http
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "client",
    "first_name": "John",
    "last_name": "Doe",
    ...
  }
}
```

### Profiles

#### Get Profile
```http
GET /api/profiles/:id
```

**Response:**
```json
{
  "profile": {
    "id": "uuid",
    "user_id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "age": 25,
    "location": "New York",
    "profile_picture_url": "https://...",
    "bio": "Bio text",
    "mbti_type": "INTJ",
    "meeting_types": ["talk", "activities"],
    "interests": ["hiking", "reading"],
    "average_rating": 4.5,
    "total_reviews": 10,
    "is_verified": true
  }
}
```

#### Update Profile
```http
PUT /api/profiles/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "age": 25,
  "location": "New York",
  "bio": "Updated bio",
  "mbtiType": "INTJ",
  "meetingTypes": ["talk", "activities"],
  "interests": ["hiking", "reading"]
}
```

#### Set Provider Availability
```http
POST /api/profiles/me/availability
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "availability": [
    {
      "dayOfWeek": 1,
      "startTime": "09:00:00",
      "endTime": "17:00:00",
      "timezone": "UTC"
    }
  ]
}
```

#### Set Provider Pricing
```http
POST /api/profiles/me/pricing
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "pricing": [
    {
      "meetingType": "talk",
      "pricePerHour": 50,
      "minimumDurationMinutes": 60
    }
  ]
}
```

### Bookings

#### Create Booking
```http
POST /api/bookings
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "providerId": "uuid",
  "meetingType": "talk",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T11:00:00Z",
  "durationMinutes": 60,
  "meetingLocation": "Coffee Shop",
  "notes": "Optional notes"
}
```

**Response:**
```json
{
  "message": "Booking created successfully",
  "booking": {
    "id": "uuid",
    "client_id": "uuid",
    "provider_id": "uuid",
    "status": "pending",
    "price": 50.00,
    ...
  }
}
```

#### Get Bookings
```http
GET /api/bookings/me?status=pending&role=client
```

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): pending, accepted, rejected, cancelled, completed, disputed
- `role` (optional): client, provider

**Response:**
```json
{
  "bookings": [
    {
      "id": "uuid",
      "client_id": "uuid",
      "provider_id": "uuid",
      "status": "pending",
      "start_time": "2024-01-15T10:00:00Z",
      "end_time": "2024-01-15T11:00:00Z",
      "price": 50.00,
      ...
    }
  ]
}
```

#### Get Booking by ID
```http
GET /api/bookings/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

#### Accept Booking
```http
POST /api/bookings/:id/accept
```

**Headers:**
```
Authorization: Bearer <token>
```

#### Reject Booking
```http
POST /api/bookings/:id/reject
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "reason": "Optional reason"
}
```

#### Cancel Booking
```http
POST /api/bookings/:id/cancel
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "reason": "Optional reason"
}
```

#### Complete Booking
```http
POST /api/bookings/:id/complete
```

**Headers:**
```
Authorization: Bearer <token>
```

### Reviews

#### Create Review
```http
POST /api/reviews
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookingId": "uuid",
  "rating": 5,
  "comment": "Great experience!"
}
```

#### Get Reviews for User
```http
GET /api/reviews/user/:userId
```

**Response:**
```json
{
  "reviews": [
    {
      "id": "uuid",
      "rating": 5,
      "comment": "Great experience!",
      "first_name": "John",
      "last_name": "Doe",
      "created_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

#### Get Reviews for Booking
```http
GET /api/reviews/booking/:bookingId
```

### Payments

#### Create Payment Intent
```http
POST /api/payments/create-intent
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookingId": "uuid"
}
```

**Response:**
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentIntentId": "pi_xxx"
}
```

#### Confirm Payment
```http
POST /api/payments/confirm
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookingId": "uuid",
  "paymentIntentId": "pi_xxx"
}
```

#### Get Payment History
```http
GET /api/payments/me
```

**Headers:**
```
Authorization: Bearer <token>
```

### Search

#### Search Providers
```http
GET /api/search/providers?mbtiType=INTJ&meetingType=talk&minRating=4.0&page=1&limit=20
```

**Query Parameters:**
- `mbtiType` (optional): MBTI personality type
- `meetingType` (optional): talk, activities, both, virtual
- `minRating` (optional): Minimum rating (0-5)
- `latitude` (optional): Latitude for location search
- `longitude` (optional): Longitude for location search
- `radius` (optional): Search radius in kilometers
- `interests` (optional): Comma-separated interests
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 20)

**Response:**
```json
{
  "providers": [
    {
      "user_id": "uuid",
      "first_name": "John",
      "last_name": "Doe",
      "mbti_type": "INTJ",
      "average_rating": 4.5,
      "total_reviews": 10,
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Calendar

#### Get Google Calendar Auth URL
```http
GET /api/calendar/auth/google
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "authUrl": "https://accounts.google.com/o/oauth2/auth?..."
}
```

#### Create Calendar Event
```http
POST /api/calendar/event
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "bookingId": "uuid"
}
```

#### Get Calendar Events
```http
GET /api/calendar/events
```

**Headers:**
```
Authorization: Bearer <token>
```

### Users

#### Get User
```http
GET /api/users/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

#### Block User
```http
POST /api/users/:id/block
```

**Headers:**
```
Authorization: Bearer <token>
```

#### Report User
```http
POST /api/users/:id/report
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "reportType": "inappropriate_behavior",
  "description": "Report description",
  "bookingId": "uuid"
}
```

#### Get Notifications
```http
GET /api/users/me/notifications
```

**Headers:**
```
Authorization: Bearer <token>
```

#### Mark Notification as Read
```http
PATCH /api/users/me/notifications/:id/read
```

**Headers:**
```
Authorization: Bearer <token>
```

## Error Responses

All errors follow this format:

```json
{
  "message": "Error message",
  "error": {
    "details": "Additional error details"
  }
}
```

### Common Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to 100 requests per 15 minutes per IP address.

## Webhooks

### Stripe Webhook

**Endpoint:**
```
POST /api/payments/webhook
```

**Headers:**
```
stripe-signature: <signature>
```

**Events:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`



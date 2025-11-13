# Backend Setup Guide

## Quick Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set Up Environment Variables

The `.env` file has been created with default values. **IMPORTANT**: Update the database password to match your PostgreSQL password.

Edit `backend/.env`:
```env
DB_PASSWORD=your_actual_postgres_password
JWT_SECRET=your_super_secret_key_at_least_32_characters
```

### 3. Set Up Database

#### Option A: Run Full Schema (Recommended)
```bash
# Connect to PostgreSQL
psql -U postgres -d panion_db

# Run the schema file
\i backend/database/schema.sql
```

#### Option B: Add Missing Columns Only
If your database already exists but is missing columns:

```bash
psql -U postgres -d panion_db -f backend/database/ensure_columns.sql
```

### 4. Start the Backend Server

```bash
cd backend
npm run dev
```

The server should start on `http://localhost:3000`

## Troubleshooting

### Error: JWT_SECRET is not set
- Make sure the `.env` file exists in the `backend` directory
- Check that `JWT_SECRET` is set in the `.env` file
- Restart the server after creating/updating `.env`

### Error: Database column not found
- Run `backend/database/ensure_columns.sql` to add missing columns
- Or run the full schema: `backend/database/schema.sql`

### Error: Cannot connect to database
- Make sure PostgreSQL is running
- Check your database credentials in `.env`
- Verify the database exists: `panion_db`

### Error: Password authentication failed
- Update `DB_PASSWORD` in `.env` to match your PostgreSQL password
- Restart the server

## Testing

1. Check if the server starts: `npm run dev`
2. Check health endpoint: `http://localhost:3000/health`
3. Try registration: `POST http://localhost:3000/api/auth/register`

## Environment Variables

Required variables:
- `JWT_SECRET` - Secret key for JWT tokens (REQUIRED)
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_NAME` - Database name (default: panion_db)
- `DB_USER` - Database user (default: postgres)
- `DB_PASSWORD` - Database password (REQUIRED)

Optional variables:
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (default: development)
- `FRONTEND_URL` - Frontend URL (default: http://localhost:3001)
- `JWT_EXPIRES_IN` - JWT expiration (default: 7d)


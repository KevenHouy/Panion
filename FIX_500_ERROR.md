# Fixing 500 Error on Registration

## Quick Diagnosis

A 500 error usually means one of these issues:

1. **Missing JWT_SECRET** - Most common cause
2. **Missing database columns** - Database schema not up to date
3. **Database connection issue** - PostgreSQL not running or wrong credentials
4. **Missing .env file** - Environment variables not set

## Step 1: Check Environment Variables

Run this command in the backend directory:

```bash
cd backend
node CHECK_ENV.js
```

This will tell you which environment variables are missing.

## Step 2: Create .env File

If you don't have a `.env` file in the `backend` directory:

1. Create a file named `.env` in the `backend` directory
2. Add these lines (replace with your actual values):

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=panion_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT Configuration (REQUIRED)
JWT_SECRET=your_super_secret_jwt_key_make_it_long_and_random_at_least_32_characters

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3001
```

**Important**: Replace `your_postgres_password` with your actual PostgreSQL password, and `your_super_secret_jwt_key_make_it_long_and_random_at_least_32_characters` with a random string (at least 32 characters).

## Step 3: Check Database Schema

Make sure your database has all required columns. Run this SQL in your PostgreSQL database:

```sql
-- Check if columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;
```

If columns are missing, run the full schema:

```sql
-- Run the schema.sql file
\i backend/database/schema.sql
```

Or manually add missing columns:

```sql
-- Add missing columns if they don't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS horoscope VARCHAR(20);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS primary_type VARCHAR(100);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sub_types TEXT[] DEFAULT ARRAY[]::TEXT[];
```

## Step 4: Check Backend Logs

1. Look at your backend terminal/console
2. Try registration again
3. Check for error messages like:
   - "JWT_SECRET is not set"
   - "column does not exist"
   - "connection refused"
   - Database authentication errors

## Step 5: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try registration again
4. Look for the error message in the response
5. Check Network tab → find `/api/auth/register` request → check Response tab

## Common Fixes

### Fix 1: Missing JWT_SECRET

**Error**: "JWT_SECRET is not set"

**Solution**: Add `JWT_SECRET=your_secret_key` to your `.env` file

### Fix 2: Missing Database Columns

**Error**: "column does not exist" or error code `42703`

**Solution**: Run the database schema SQL file or add missing columns manually

### Fix 3: Database Connection Error

**Error**: "connection refused" or "ECONNREFUSED"

**Solution**: 
- Make sure PostgreSQL is running
- Check database credentials in `.env` file
- Verify database exists: `panion_db`

### Fix 4: Database Authentication Error

**Error**: "password authentication failed" or error code `28P01`

**Solution**: Check your database password in `.env` file

## Testing the Fix

1. Restart your backend server
2. Try registration again
3. Check browser console for detailed error messages
4. Check backend logs for any errors

## Still Getting 500 Error?

1. **Check backend logs** - The error should now show more details
2. **Check browser console** - The error response should include the actual error message
3. **Check database** - Make sure PostgreSQL is running and accessible
4. **Check .env file** - Make sure all required variables are set

The improved error handling should now show you exactly what's wrong!


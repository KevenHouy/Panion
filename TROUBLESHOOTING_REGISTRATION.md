# Troubleshooting Registration Issues

## Common Issues and Solutions

### 1. "Registration failed" Error

#### Check Backend is Running
- Make sure the backend server is running on port 3000
- Check terminal/console for backend errors
- Verify database connection in backend logs

#### Check Database Schema
The database needs to have the `horoscope` column. If you get an error about a missing column:

**Option 1: Run the migration SQL**
```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS horoscope VARCHAR(20);
```

**Option 2: Recreate the database**
Run the full schema.sql file to ensure all columns exist.

#### Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for error messages when registration fails
4. Check Network tab for the API request/response

#### Check Backend Logs
Look at the backend terminal/console for:
- Database connection errors
- SQL errors
- Validation errors
- Detailed error messages

### 2. Validation Errors

Common validation issues:
- **Email**: Must be a valid email format
- **Password**: Must be at least 8 characters
- **firstName/lastName**: Cannot be empty
- **age**: Must be 18 or older (optional)
- **primaryType**: Required for registration
- **horoscope**: Must be one of the 12 zodiac signs (optional)
- **mbtiType**: Must be one of the 16 MBTI types (optional)

### 3. Database Connection Issues

If the backend can't connect to the database:
1. Check if PostgreSQL is running
2. Verify database credentials in `.env` file
3. Check if database exists: `panion_db`
4. Verify database host and port

### 4. Missing Database Columns

If you see errors about missing columns:
1. Run the migration script: `backend/database/migrations/add_horoscope_column.sql`
2. Or run the full schema: `backend/database/schema.sql`

### 5. Network Errors

If you see network errors:
1. Check if backend is running on `http://localhost:3000`
2. Check if frontend is running on `http://localhost:3001`
3. Verify CORS is configured correctly
4. Check browser console for CORS errors

## Debug Steps

1. **Check Browser Console**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for error messages
   - Check what data is being sent

2. **Check Network Tab**
   - Open DevTools (F12)
   - Go to Network tab
   - Try registration again
   - Click on the `/api/auth/register` request
   - Check Request and Response tabs
   - Look for error messages in response

3. **Check Backend Logs**
   - Look at backend terminal/console
   - Check for database errors
   - Check for validation errors
   - Look for SQL errors

4. **Test Database Connection**
   - Try connecting to PostgreSQL directly
   - Verify database exists
   - Check if tables exist
   - Verify columns exist

## Quick Fixes

### Add Missing Horoscope Column
```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS horoscope VARCHAR(20);
```

### Add Missing Primary Type Column
```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS primary_type VARCHAR(100);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sub_types TEXT[] DEFAULT ARRAY[]::TEXT[];
```

### Check Database Schema
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
```

## Getting More Details

The improved error handling now shows:
- Validation errors with specific field names
- Database errors with error codes
- Network errors with connection details
- More detailed error messages in browser console

Check the browser console and backend logs for specific error messages.


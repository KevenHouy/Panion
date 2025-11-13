# Fixes Applied for 500 Error

## Summary

Fixed the 500 error on registration by addressing the most common causes:

### 1. ✅ Created .env File
- **Issue**: Missing `.env` file with `JWT_SECRET` (most common cause of 500 error)
- **Fix**: Created `backend/.env` file with all required environment variables
- **Location**: `backend/.env`
- **Required Variables**:
  - `JWT_SECRET` - Secret key for JWT tokens (REQUIRED)
  - `DB_HOST` - Database host (default: localhost)
  - `DB_PORT` - Database port (default: 5432)
  - `DB_NAME` - Database name (default: panion_db)
  - `DB_USER` - Database user (default: postgres)
  - `DB_PASSWORD` - Database password (default: postgres - **UPDATE THIS**)

### 2. ✅ Improved Error Handling
- **Enhanced error messages**: Now shows detailed error information including error codes and hints
- **Database column fallbacks**: Progressive fallbacks if database columns are missing
- **JWT_SECRET validation**: Checks if JWT_SECRET is set before generating tokens
- **Better logging**: Detailed error logging in backend console

### 3. ✅ Database Error Handling
- **Progressive fallbacks**: If columns are missing, tries different insert strategies
- **Graceful degradation**: Can create profiles even if some columns don't exist
- **Better error messages**: Shows exactly which column is missing

### 4. ✅ Frontend Error Display
- **Detailed error messages**: Shows error messages with hints and codes
- **Console logging**: Logs detailed error information for debugging
- **User-friendly messages**: Converts technical errors to user-friendly messages

## Files Modified

1. **backend/routes/auth.js**
   - Added JWT_SECRET validation
   - Improved database error handling with progressive fallbacks
   - Enhanced error messages with detailed information
   - Better logging for debugging

2. **frontend/src/store/authStore.js**
   - Improved error handling to show detailed error messages
   - Added console logging for debugging
   - Better error message formatting

3. **backend/.env** (created)
   - Added all required environment variables
   - Set default values for development

4. **backend/create-env.js** (created)
   - Script to create .env file if it doesn't exist

5. **backend/database/ensure_columns.sql** (created)
   - SQL script to add missing columns to profiles table

6. **backend/SETUP.md** (created)
   - Setup guide for backend
   - Troubleshooting tips

## Next Steps

### 1. Update Database Password
**IMPORTANT**: Update `DB_PASSWORD` in `backend/.env` to match your PostgreSQL password:

```env
DB_PASSWORD=your_actual_postgres_password
```

### 2. Update JWT_SECRET (Recommended)
Change `JWT_SECRET` to a random secret key (at least 32 characters):

```env
JWT_SECRET=your_random_secret_key_at_least_32_characters_long
```

### 3. Set Up Database Schema
If your database doesn't have all required columns:

**Option A: Run full schema**
```bash
psql -U postgres -d panion_db -f backend/database/schema.sql
```

**Option B: Add missing columns only**
```bash
psql -U postgres -d panion_db -f backend/database/ensure_columns.sql
```

### 4. Restart Backend Server
After updating `.env` file:

```bash
cd backend
npm run dev
```

### 5. Test Registration
Try registering again. The error should now be fixed, or you'll see a detailed error message explaining what's wrong.

## Troubleshooting

### Still Getting 500 Error?

1. **Check backend terminal** - Look for error messages
2. **Check browser console** - Look for detailed error messages
3. **Verify .env file** - Make sure `JWT_SECRET` is set
4. **Check database** - Make sure PostgreSQL is running and accessible
5. **Check database schema** - Make sure all required columns exist

### Common Issues

**Error: JWT_SECRET is not set**
- Make sure `.env` file exists in `backend` directory
- Check that `JWT_SECRET` is set in `.env` file
- Restart the server after creating/updating `.env`

**Error: Database column not found**
- Run `backend/database/ensure_columns.sql` to add missing columns
- Or run the full schema: `backend/database/schema.sql`

**Error: Cannot connect to database**
- Make sure PostgreSQL is running
- Check your database credentials in `.env`
- Verify the database exists: `panion_db`

**Error: Password authentication failed**
- Update `DB_PASSWORD` in `.env` to match your PostgreSQL password
- Restart the server

## Testing

1. **Check if server starts**: `cd backend && npm run dev`
2. **Check health endpoint**: `http://localhost:3000/health`
3. **Try registration**: Register a new user
4. **Check for errors**: Look at backend terminal and browser console

## Success Indicators

✅ Backend server starts without errors
✅ Health endpoint returns `{ status: 'ok' }`
✅ Registration succeeds
✅ User is created in database
✅ JWT token is generated successfully

If you see any of these, the fix is working!


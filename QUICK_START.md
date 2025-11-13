# Quick Start Guide - Preview Panion

This guide will help you quickly preview the Panion application.

## Option 1: Frontend Only Preview (Fastest)

If you just want to see the UI without the backend:

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the frontend server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   - The app will be available at `http://localhost:3001`
   - Note: API calls will fail without the backend, but you can see the UI

## Option 2: Full Stack Preview (Recommended)

### Prerequisites
- Node.js installed
- PostgreSQL installed (or use a cloud database)

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Set Up Database

**Option A: Local PostgreSQL**
```bash
# Create database
createdb panion_db

# Run schema
psql -U postgres -d panion_db -f database/schema.sql
```

**Option B: Skip Database (for UI preview only)**
- The backend will fail to connect, but you can still see the frontend UI

### Step 3: Configure Environment Variables

Create `backend/.env`:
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
FRONTEND_URL=http://localhost:3001
COMMISSION_RATE=0.15
```

Create `frontend/.env`:
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### Step 4: Start Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:3001`

### Step 5: Open Browser

1. Open `http://localhost:3001` in your browser
2. You should see the Panion home page
3. Try registering a new user to test the flow

## Troubleshooting

### Port Already in Use
If port 3000 or 3001 is already in use:
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.js`

### Database Connection Error
- Make sure PostgreSQL is running
- Check database credentials in `backend/.env`
- Try: `psql -U postgres -l` to list databases

### Dependencies Not Installing
- Make sure Node.js is installed: `node --version`
- Try: `npm cache clean --force`
- Try: Delete `node_modules` and `package-lock.json`, then `npm install`

## Quick Preview Without Database

If you want to see the UI without setting up the database:

1. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start frontend:**
   ```bash
   npm run dev
   ```

3. **Open browser:**
   - Go to `http://localhost:3001`
   - You'll see the UI, but API calls will fail
   - This is good for checking the design and layout

## Next Steps

Once you can preview the app:
1. Set up the database properly
2. Configure all environment variables
3. Test the full functionality
4. See SETUP_GUIDE.md for complete setup instructions



# How to Preview Panion

There are several ways to preview the Panion application, depending on what you want to see:

## Option 1: Frontend UI Only (Fastest - No Backend Needed)

**Best for:** Seeing the design, layout, and UI components

### Steps:

1. **Install Node.js** (if not already installed):
   - Download from: https://nodejs.org/
   - Install the LTS version
   - Restart your terminal/IDE after installation

2. **Open Terminal in the frontend folder:**
   ```bash
   cd frontend
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   - The app will open at: `http://localhost:3001`
   - You'll see the UI, but API calls won't work (that's okay for preview!)

### What You'll See:
- ✅ Home page with features
- ✅ Browse page (empty but styled)
- ✅ Login/Register pages
- ✅ Profile pages (layout)
- ✅ Dashboard (layout)
- ✅ All UI components and styling
- ❌ API calls will fail (expected without backend)

## Option 2: Quick Start Scripts (Windows)

I've created batch scripts to help you:

### For Frontend Only:
1. **Double-click:** `start-frontend.bat`
   - This will install dependencies and start the frontend
   - Open `http://localhost:3001` in your browser

### For Backend:
1. **Double-click:** `start-backend.bat`
   - This will install dependencies and start the backend
   - Backend runs on `http://localhost:3000`

### For Both:
1. Open **two separate terminals**
2. Run `start-backend.bat` in one terminal
3. Run `start-frontend.bat` in another terminal
4. Open `http://localhost:3001` in your browser

## Option 3: Full Stack Preview (Complete Setup)

**Best for:** Testing full functionality

### Prerequisites:
- Node.js installed
- PostgreSQL installed (or use cloud database)
- Database set up

### Steps:

1. **Set up database:**
   ```bash
   createdb panion_db
   psql -U postgres -d panion_db -f backend/database/schema.sql
   ```

2. **Create backend/.env file:**
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=panion_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key
   FRONTEND_URL=http://localhost:3001
   ```

3. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

5. **Start backend (Terminal 1):**
   ```bash
   cd backend
   npm run dev
   ```

6. **Start frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```

7. **Open browser:**
   - Go to: `http://localhost:3001`
   - You can now test full functionality!

## Troubleshooting

### "npm is not recognized"
- **Solution:** Install Node.js from https://nodejs.org/
- Restart your terminal/IDE after installation
- Verify: Run `node --version` and `npm --version`

### "Port 3001 already in use"
- **Solution:** Change the port in `frontend/vite.config.js`
- Or close the application using port 3001

### "Port 3000 already in use"
- **Solution:** Change the `PORT` in `backend/.env`
- Or close the application using port 3000

### "Cannot connect to database"
- **Solution:** 
  - Make sure PostgreSQL is running
  - Check database credentials in `backend/.env`
  - Or use Option 1 (Frontend Only) to preview UI

### Dependencies won't install
- **Solution:**
  - Make sure you're in the correct directory
  - Try: `npm cache clean --force`
  - Delete `node_modules` folder and try again

## Quick Preview (No Setup)

If you just want to see the code structure:
1. Open the project in your IDE
2. View the files in `frontend/src/pages/` to see the components
3. View `frontend/src/index.css` for styling
4. View `README.md` for documentation

## What Each Option Shows

### Option 1 (Frontend Only):
- ✅ All UI components
- ✅ Page layouts
- ✅ Styling and design
- ✅ Navigation
- ❌ No data (API calls fail)
- ❌ No authentication
- ❌ No booking functionality

### Option 2 (With Backend):
- ✅ All UI components
- ✅ Full functionality
- ✅ API calls work
- ✅ Authentication
- ✅ Database interactions
- ❌ Requires database setup

## Recommended Approach

1. **Start with Option 1** to see the UI quickly
2. **Then set up Option 3** for full testing
3. **Use the batch scripts** for convenience

## Need Help?

- Check `SETUP_GUIDE.md` for detailed setup
- Check `QUICK_START.md` for quick setup
- Check `README.md` for project overview

## Next Steps After Preview

Once you can preview the app:
1. Test all the pages
2. Try registering a user
3. Test the booking flow
4. Check the API documentation
5. Set up production environment



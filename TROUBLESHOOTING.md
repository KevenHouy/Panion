# Troubleshooting Guide

## Issue: Blank Page / Can't See Anything

If you see a blank page when accessing `http://localhost:3001`, try these steps:

### 1. Check Browser Console
- Press `F12` or `Right-click > Inspect`
- Go to the "Console" tab
- Look for any red error messages
- Common errors:
  - Module not found
  - Syntax errors
  - Import errors

### 2. Check Network Tab
- In browser DevTools, go to "Network" tab
- Refresh the page
- Look for failed requests (red)
- Check if main.jsx is loading (status 200)

### 3. Clear Browser Cache
- Press `Ctrl + Shift + Delete`
- Clear cached images and files
- Or try `Ctrl + F5` to hard refresh

### 4. Check Server is Running
```bash
# Check if server is running
netstat -ano | findstr ":3001"

# Should show LISTENING
```

### 5. Try Different Browser
- Try Chrome, Firefox, or Edge
- Sometimes browser extensions can interfere

### 6. Check Local Storage
- Open DevTools > Application > Local Storage
- Clear `auth-storage` if it exists
- Refresh the page

### 7. Restart Server
```bash
# Stop the server (Ctrl + C in terminal)
# Then restart:
cd frontend
npm run dev
```

### 8. Check for JavaScript Errors
- Open browser console
- Look for any red errors
- Common issues:
  - Missing dependencies
  - Import path errors
  - React rendering errors

## Common Errors and Solutions

### Error: "Cannot find module"
**Solution:** Run `npm install` in the frontend directory

### Error: "Port 3001 already in use"
**Solution:** 
- Change port in `vite.config.js`
- Or kill the process using port 3001

### Error: "Failed to fetch"
**Solution:** 
- Backend is not running
- Or CORS issue
- Check backend server is running on port 3000

### Error: Blank white page
**Solution:**
1. Check browser console for errors
2. Clear browser cache
3. Restart development server
4. Check if React is rendering (inspect element)

### Error: "auth-storage" related
**Solution:**
1. Clear localStorage
2. Open DevTools > Application > Local Storage
3. Delete `auth-storage`
4. Refresh page

## Debugging Steps

1. **Check Server Logs**
   - Look at the terminal where `npm run dev` is running
   - Check for any error messages
   - Look for compilation errors

2. **Check Browser Console**
   - Open DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Verify Files Exist**
   - Check `frontend/src/main.jsx` exists
   - Check `frontend/src/App.jsx` exists
   - Check `frontend/index.html` exists

4. **Check Dependencies**
   ```bash
   cd frontend
   npm list
   # Should show all dependencies installed
   ```

5. **Rebuild Dependencies**
   ```bash
   cd frontend
   rm -rf node_modules
   npm install
   npm run dev
   ```

## Still Having Issues?

1. **Check the terminal output** - Look for any error messages
2. **Check browser console** - Look for JavaScript errors
3. **Try accessing the URL directly** - `http://localhost:3001`
4. **Check firewall** - Make sure port 3001 is not blocked
5. **Try different port** - Change port in `vite.config.js`

## Getting Help

If you're still having issues:
1. Check the browser console for specific error messages
2. Check the terminal where the server is running
3. Take a screenshot of any error messages
4. Check if all files are in place
5. Verify Node.js and npm are installed correctly


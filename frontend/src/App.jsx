import React from 'react';
import { Routes, Route } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Layout from './components/Layout';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Profile from './pages/Profile';
import Booking from './pages/Booking';
import Review from './pages/Review';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import BookingDetail from './pages/BookingDetail';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  // Get auth state with error handling
  let isAuthenticated = false;
  try {
    const authState = useAuthStore();
    isAuthenticated = authState?.isAuthenticated || false;
  } catch (error) {
    console.warn('Error reading auth state:', error);
    // Continue with isAuthenticated = false
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/profile/:id" element={<Profile />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/:id"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/:id/detail"
          element={
            <ProtectedRoute>
              <BookingDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review/:bookingId"
          element={
            <ProtectedRoute>
              <Review />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;

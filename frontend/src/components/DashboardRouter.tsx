import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';

/**
 * Smart dashboard router that redirects users to their role-appropriate dashboard
 * This component handles the routing logic for authenticated users
 */
const DashboardRouter: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  
  // Check both Redux state and localStorage for authentication
  const storedUser = authService.getUser();
  const hasToken = !!authService.getAccessToken();
  const isAuthed = isAuthenticated || (!!storedUser && hasToken);
  const currentUser = user || storedUser;

  // If not authenticated, redirect to login
  if (!isAuthed || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Check if user needs to complete onboarding
  if (!currentUser.onboarding_completed && currentUser.role === 'user') {
    return <Navigate to="/onboarding" replace />;
  }

  // Route based on user role
  switch (currentUser.role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'guide':
      return <Navigate to="/guide" replace />;
    case 'user':
      return <Navigate to="/dashboard" replace />;
    default:
      // Unknown role, redirect to home
      console.warn(`Unknown user role: ${currentUser.role}`);
      return <Navigate to="/" replace />;
  }
};

export default DashboardRouter;

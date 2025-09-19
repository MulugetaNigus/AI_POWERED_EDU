import React, { useEffect, useState, useRef } from 'react';
import { useClerk, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';

interface SessionTimeoutHandlerProps {
  timeoutMinutes?: number; // Timeout in minutes
  warningMinutes?: number; // Warning before timeout in minutes
  onTimeout?: () => void; // Optional callback when timeout occurs
  onWarning?: () => void; // Optional callback when warning occurs
}

const SessionTimeoutHandler: React.FC<SessionTimeoutHandlerProps> = ({
  timeoutMinutes = 30, // Default timeout: 30 minutes
  warningMinutes = 1, // Default warning: 1 minute before timeout
  onTimeout,
  onWarning,
}) => {
  const { signOut } = useClerk();
  const { isSignedIn } = useUser();
  const navigate = useNavigate();
  const [showWarning, setShowWarning] = useState(false);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  // Convert minutes to milliseconds
  const timeoutDuration = timeoutMinutes * 60 * 1000;
  const warningDuration = warningMinutes * 60 * 1000;

  // Reset timers when user activity is detected
  const resetTimers = () => {
    console.log('Activity detected, resetting timers');
    
    // Clear existing timers
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    
    // Update last activity timestamp
    lastActivityRef.current = Date.now();
    
    // Hide warning if it's showing
    if (showWarning) setShowWarning(false);
    
    // Set new warning timer
    warningTimerRef.current = setTimeout(() => {
      console.log('Warning timer triggered');
      setShowWarning(true);
      if (onWarning) onWarning();
    }, timeoutDuration - warningDuration);
    
    // Set new logout timer
    logoutTimerRef.current = setTimeout(() => {
      console.log('Logout timer triggered');
      handleLogout();
    }, timeoutDuration);
  };

  // Handle user logout
  const handleLogout = async () => {
    if (isSignedIn) {
      try {
        // Call optional callback
        if (onTimeout) onTimeout();
        
        // Log out the user
        await signOut();
        
        // Redirect to sign-in page
        navigate('/signin');
      } catch (error) {
        console.error('Error during automatic logout:', error);
      }
    }
  };

  // Function to check for inactivity
  const checkInactivity = () => {
    if (!isSignedIn) return;
    
    const now = Date.now();
    const timeSinceLastActivity = now - lastActivityRef.current;
    
    console.log(`Time since last activity: ${Math.round(timeSinceLastActivity / 1000)} seconds`);
    
    // If warning threshold reached but not yet shown
    if (timeSinceLastActivity >= (timeoutDuration - warningDuration) && !showWarning) {
      console.log('Warning threshold reached');
      setShowWarning(true);
      if (onWarning) onWarning();
    }
    
    // If timeout threshold reached
    if (timeSinceLastActivity >= timeoutDuration) {
      console.log('Timeout threshold reached');
      handleLogout();
      return;
    }
  };

  // Set up event listeners for user activity
  useEffect(() => {
    if (!isSignedIn) return;

    console.log('Setting up session timeout handler');
    console.log(`Timeout duration: ${timeoutMinutes} minutes`);
    console.log(`Warning duration: ${warningMinutes} minutes before timeout`);

    // Events to track user activity
    const activityEvents = [
      'mousedown', 'mousemove', 'keydown',
      'scroll', 'touchstart', 'click', 'keypress'
    ];
    
    // Initialize last activity timestamp
    lastActivityRef.current = Date.now();
    
    // Function to handle user activity
    const handleUserActivity = () => {
      // Only reset if we're not already in warning state
      if (!showWarning) {
        lastActivityRef.current = Date.now();
      }
    };
    
    // Add event listeners
    activityEvents.forEach(event => {
      window.addEventListener(event, handleUserActivity, true);
    });
    
    // Set up interval to check inactivity
    const inactivityCheckInterval = setInterval(checkInactivity, 10000); // Check every 10 seconds
    
    // Clean up
    return () => {
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
      clearInterval(inactivityCheckInterval);
      
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleUserActivity, true);
      });
    };
  }, [isSignedIn]); // Re-run when login status changes

  // Warning modal
  return showWarning ? (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md mx-auto shadow-xl">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Session Timeout Warning
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Your session will expire in {warningMinutes} {warningMinutes === 1 ? 'minute' : 'minutes'} due to inactivity.
          Do you want to stay logged in?
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Logout
          </button>
          <button
            onClick={() => {
              // Reset last activity timestamp
              lastActivityRef.current = Date.now();
              setShowWarning(false);
              console.log('Session extended by user');
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Stay Logged In
          </button>
        </div>
      </div>
    </div>
  ) : null;
};

export default SessionTimeoutHandler;

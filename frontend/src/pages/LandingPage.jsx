
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Login from '../components/LoginSignup/Login/Login';
import Signup from '../components/LoginSignup/Signup/Signup';

const LandingPage = () => {
  const [showSignup, setShowSignup] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("🔄 LandingPage useEffect - isAuthenticated:", isAuthenticated);
    
    if (isAuthenticated) {
      console.log("🎯 Redirecting authenticated user...");
      const redirectPath = isAdmin ? "/admin/dashboard" : "/dashboard";
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  // If authenticated, show nothing (will redirect)
  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {!showSignup ? (
        <Login onRegister={() => setShowSignup(true)} />
      ) : (
        <Signup onLogin={() => setShowSignup(false)} />
      )}
    </div>
  );
};

export default LandingPage;
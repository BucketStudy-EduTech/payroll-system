import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Toast from '../../Toast/Toast';

const Login = ({ onRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('');

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const showToastMessage = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Login.jsx - Update the login success part
const handleLogin = async (e) => {
  e.preventDefault();
  setLoading(true);
  setServerError("");

  try {
    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ 
        username: username,
        password: password 
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Login failed:", response.status, errorText);
      
      try {
        const errorData = JSON.parse(errorText);
        setServerError(errorData.message || `Login failed: ${response.status}`);
      } catch (parseError) {
        setServerError(`Login failed: ${response.status} - ${errorText}`);
      }
      return;
    }

    const data = await response.json();
    console.log("🔐 Login API Response:", data);

    if (data.accessToken) {
      // Create user data with the token
      const userData = {
        username: username,
        email: username,
        token: data.accessToken
      };

      console.log("✅ Calling login function with token");
      login(userData, data.accessToken);
      
      showToastMessage("Login successful! Redirecting...", "success");
      
      // Let the AuthContext handle the redirection based on role
      setTimeout(() => {
        // We'll handle navigation in the App.jsx based on the role
        window.location.href = '/dashboard'; // Force refresh to update navbar
      }, 1000);
      
    } else {
      setServerError("Invalid response from server: No token received");
    }
  } catch (error) {
    console.error("❌ Network error:", error);
    setServerError("Network error: Unable to connect to server");
  } finally {
    setLoading(false);
  }
};

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  // Test credentials helper
  const fillTestCredentials = (type) => {
    if (type === 'admin') {
      setUsername('admin@payroll.com');
      setPassword('adminpass');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">P</span>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Welcome to PayrollPro
          </h2>
          <p className="text-slate-700 text-sm">
            Sign in to access your payroll dashboard
          </p>
        </div>

        {/* Error message */}
        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-4">
            <div className="flex items-center">
              <span className="text-red-500 text-lg mr-2">⚠</span>
              <p className="text-red-700 text-sm">{serverError}</p>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {showToast && (
          <Toast message={toastMessage} type={toastType} />
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Username (Email) */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-black">
              Email Address
            </label>
            <input
              id="username"
              type="email"
              placeholder="Enter your company email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
              className="text-black w-full px-4 py-3 border-2 border-slate-400 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-slate-500 disabled:bg-slate-50"
              autoFocus
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-black">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="text-black w-full px-4 py-3 border-2 border-slate-400 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-slate-500 disabled:bg-slate-50 pr-12"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                disabled={loading}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-lg text-gray-600 hover:text-gray-800"
              >
                {showPassword ? '👁️' : '🔒'}
              </button>
            </div>
          </div>

          {/* Quick Test Buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillTestCredentials('admin')}
              className="flex-1 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Fill Admin
            </button>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-t-2 border-white border-solid rounded-full animate-spin mr-2"></div>
                Signing In...
              </div>
            ) : (
              'Access Payroll Portal'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-slate-700 border-t pt-4">
          <button
            type="button"
            onClick={onRegister}
            disabled={loading}
            className="text-indigo-600 hover:text-indigo-800 font-medium underline disabled:opacity-50"
          >
            Create Employee Account
          </button>
        </div>

        <div className="mt-4 text-center text-xs text-slate-500">
          <strong>Demo:</strong> admin@payroll.com / adminpass
        </div>
      </div>
    </div>
  );
};

export default Login;
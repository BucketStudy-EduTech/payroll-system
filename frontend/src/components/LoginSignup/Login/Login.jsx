import React, { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';

const Login = ({ onClose, onRegister, onForgot }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setServerError('');

    try {
      const response = await fetch('http://localhost:9095/api/auth/login', {
        method: 'POST',
        headers: {  
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch (jsonError) {
        if (!response.ok) {
          setServerError(`Login failed with status ${response.status}.`);
          setLoading(false);
          return;
        }
        console.warn("Response had no JSON body.");
      }

      if (response.ok) {
        // ✅ Login success
        const userData = {
          name: data.name,
          email,
          role: data.role,
          id: data.uid,
        };

        login(userData, data.token);
        onClose();
      } else {
        // ❌ Backend rejected login
        setServerError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      // ❌ Network or fetch failure
      console.error('Login error:', error);
      setServerError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all duration-500 scale-100 opacity-100 relative animate-slideUp">
        
        {/* Close Button */}
        <button 
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-700 hover:text-black transition-all duration-300 hover:bg-slate-100 rounded-full group"
          onClick={onClose}
          disabled={loading}
        >
          <span className="text-xl group-hover:scale-110 transition-transform">✖</span>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Welcome Back!
          </h2>
          <p className="text-slate-700 text-sm">Sign in to continue your learning journey.</p>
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

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          
          {/* Email */}
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-black">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="text-black w-full px-4 py-3 border-2 border-slate-400 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-slate-500 disabled:bg-slate-50 text-base"
              autoFocus
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-black">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="text-black w-full px-4 py-3 border-2 border-slate-400 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 hover:border-slate-500 disabled:bg-slate-50 text-base pr-12"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 pr-3 flex items-center transition-transform duration-200 hover:scale-110 active:scale-95"
                disabled={loading}
              >
                <span className={`text-lg transition-all duration-300 ${showPassword ? 'text-indigo-600' : 'text-slate-700'}`}>
                  {showPassword ? "👁️" : "🔒"}
                </span>
              </button>
            </div>
          </div>

          {/* Login button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-lg transition-all duration-500 shadow-lg transform hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group mt-4"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
            <span className="relative flex items-center justify-center">
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging In...
                </>
              ) : (
                'Login to Account ✨'
              )}
            </span>
          </button>
        </form>

        {/* Footer links */}
        <div className="mt-6 text-center text-sm text-slate-700 pt-4 border-t border-slate-200">
          <button 
            type="button"
            onClick={() => {
              onClose();
              setTimeout(onForgot, 300);
            }} 
            disabled={loading}
            className="cursor-pointer text-indigo-600 hover:text-indigo-800 transition-colors font-medium underline hover:no-underline disabled:opacity-50"
          >
            Forgot Password?
          </button>
          <span className="mx-2 text-slate-400">|</span>
          <button 
            type="button"
            onClick={() => {
              onClose();
              setTimeout(onRegister, 300);
            }} 
            disabled={loading}
            className="cursor-pointer text-indigo-600 hover:text-indigo-800 transition-colors font-medium underline hover:no-underline disabled:opacity-50"
          >
            Create Account
          </button>
        </div>

        {/* Demo hint */}
        <div className="mt-4 text-center">
          <p className="text-xs text-slate-500">
            <strong>Demo:</strong> Use any registered email and password.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
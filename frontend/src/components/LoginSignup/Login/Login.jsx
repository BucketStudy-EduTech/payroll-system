
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = ({ onRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setServerError("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log("🔐 Login API Response:", data);

      if (response.ok) {
        const userData = {
          id: data.id,
          username: data.username,
          email: data.email,
          roles: data.roles,
          role: data.role,
        };

        console.log("✅ Calling login function with:", userData);
        login(userData, data.token);
        
        // Don't navigate here - let the useEffect handle it
        console.log("🔄 Login successful, waiting for state update...");
        
      } else {
        setServerError(data.message || "Invalid credentials");
      }
    } catch (error) {
      console.error("❌ Network error:", error);
      setServerError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Rest of your Login component JSX remains the same...
  const togglePasswordVisibility = () => setShowPassword(!showPassword);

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

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-black">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your company email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-lg"
              >
                {showPassword ? '👁️' : '🔒'}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Access Payroll Portal'}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-slate-700 border-t pt-4">
          <button
            type="button"
            onClick={onRegister}
            disabled={loading}
            className="text-indigo-600 hover:text-indigo-800 font-medium underline"
          >
            Create Employee Account
          </button>
        </div>

        <div className="mt-4 text-center text-xs text-slate-500">
          <strong>Demo:</strong> admin@payroll.com / admin123
        </div>
      </div>
    </div>
  );
};

export default Login;
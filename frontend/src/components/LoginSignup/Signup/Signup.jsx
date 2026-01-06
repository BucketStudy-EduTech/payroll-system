import React, { useState } from "react";
import { useAuth } from '../../../contexts/AuthContext';
import Toast from '../../Toast/Toast';

// --- Externalized InputField Component ---
const InputField = React.memo(({ label, name, type = 'text', placeholder, error, value, onChange, disabled, autoFocus = false }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-black transition-colors duration-200">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          autoFocus={autoFocus}
          className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:cursor-not-allowed text-base text-black placeholder-slate-500 ${
            error 
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200' 
              : isFocused 
                ? 'border-indigo-600 focus:border-indigo-700 focus:ring-indigo-300' 
                : 'border-slate-400 hover:border-slate-500'
          }`}
        />
        {error && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <span className="text-red-500 text-lg">⚠</span>
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-600 mt-1 animate-pulse">{error}</p>
      )}
    </div>
  );
});
InputField.displayName = 'InputField';

const PasswordField = React.memo(({ 
  label, name, placeholder, error, value, onChange, disabled, 
  showPassword, togglePasswordVisibility 
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-black transition-colors duration-200">
        {label}
      </label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:cursor-not-allowed pr-12 text-base text-black placeholder-slate-500 ${
            error 
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200' 
              : isFocused 
                ? 'border-indigo-600 focus:border-indigo-700 focus:ring-indigo-300'
                : 'border-slate-400 hover:border-slate-500'
          }`}
        />
        <button
          type="button"
          onClick={togglePasswordVisibility}
          className="absolute inset-y-0 right-0 pr-3 flex items-center transition-transform duration-200 hover:scale-110 active:scale-95"
          disabled={disabled}
        >
          <span className={`text-lg transition-all duration-300 ${showPassword ? 'text-indigo-600' : 'text-slate-700'}`}>
            {showPassword ? "👁️" : "🔒"}
          </span>
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-600 mt-1 animate-pulse">{error}</p>
      )}
    </div>
  );
});
PasswordField.displayName = 'PasswordField';

// --- Main Signup Component ---
function Signup({ onLogin }) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "employee"
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const validate = () => {
    let newErrors = {};
    
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.email.includes("@")) newErrors.email = "Invalid email address";
    if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setLoading(true);

    try {
      console.log('📝 Signup attempt with:', { 
        username: formData.username, 
        email: formData.email,
        role: formData.role
      });

      const response = await fetch('http://localhost:8080/api/auth/signup', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: [formData.role]
        }),
      });

      console.log('📨 Signup response status:', response.status);

      const responseText = await response.text();
      console.log('📨 Signup response text:', responseText);

      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
        console.log('📨 Signup response data:', data);
      } catch (jsonError) {
        console.error('❌ JSON parse error:', jsonError);
        if (!response.ok) {
          setServerError(`Registration failed with status ${response.status}. Please try again.`);
          setLoading(false);
          return;
        }
      }

      if (response.ok) {
        // Show success toast
        setToastMessage('🎉 Account created successfully! Please login to continue.');
        setShowToast(true);
        
        // Clear form
        setFormData({
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "employee"
        });
        
        // Redirect to login page after a short delay
        setTimeout(() => {
          onLogin();
        }, 2000);
        
      } else {
        // Handle specific error cases
        let errorMessage = 'Registration failed. Please try again.';
        
        if (response.status === 400) {
          errorMessage = data.message || 'Invalid data provided. Please check your information.';
        } else if (response.status === 409) {
          errorMessage = data.message || 'Email or username already exists.';
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.error) {
          errorMessage = data.error;
        }
        
        setServerError(errorMessage);
        console.error('❌ Signup failed:', errorMessage);
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      setServerError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <Toast 
          message={toastMessage} 
          type="success" 
          onClose={() => setShowToast(false)}
        />
      )}

      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all duration-500 scale-100 opacity-100 relative">
          
          {/* Back to Login Button */}
          <button 
            className="absolute top-4 left-4 w-8 h-8 flex items-center justify-center text-slate-700 hover:text-black transition-all duration-300 hover:bg-slate-100 rounded-full group"
            onClick={onLogin}
            disabled={loading}
          >
            <span className="text-xl group-hover:scale-110 transition-transform">←</span>
          </button>
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Header */}
            <div className="text-center mb-2">
              <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">P</span>
              </div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Join PayrollPro
              </h2>
              <p className="text-slate-700 text-sm">Create your employee account</p>
            </div>

            {/* Server error message */}
            {serverError && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-4">
                <div className="flex items-center">
                  <span className="text-red-500 text-lg mr-2">⚠</span>
                  <p className="text-red-700 text-sm">{serverError}</p>
                </div>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-4">
              <InputField
                label="Username"
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
                error={errors.username}
                autoFocus
              />

              <InputField
                label="Email Address"
                name="email"
                type="email"
                placeholder="Enter your company email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                error={errors.email}
              />

              {/* Role Select */}
              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm font-medium text-black transition-colors duration-200">
                  Account Type
                </label>
                <select 
                  id="role"
                  name="role" 
                  value={formData.role} 
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full px-4 py-3 border-2 border-slate-400 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-600 transition-all duration-300 hover:border-slate-500 disabled:bg-slate-50 disabled:cursor-not-allowed text-base text-black"
                >
                  <option value="employee">👨‍💼 Employee</option>
                  <option value="admin">⚙️ Administrator</option>
                </select>
              </div>

              {/* Password Fields */}
              <PasswordField
                label="Password"
                name="password"
                placeholder="Create a password (min 6 characters)"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                error={errors.password}
                showPassword={showPassword}
                togglePasswordVisibility={togglePasswordVisibility}
              />

              <PasswordField
                label="Confirm Password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                error={errors.confirmPassword}
                showPassword={showPassword}
                togglePasswordVisibility={togglePasswordVisibility}
              />
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 rounded-xl text-white font-semibold text-lg transition-all duration-500 shadow-lg transform hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group mt-4"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
              
              <span className="relative flex items-center justify-center">
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Account...
                  </>
                ) : (
                  'Create Employee Account'
                )}
              </span>
            </button>

            {/* Login Link */}
            <p className="text-center text-sm text-slate-700 pt-4 border-t border-slate-200">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onLogin}
                disabled={loading}
                className="text-indigo-600 hover:text-indigo-800 transition-all duration-300 font-medium underline hover:no-underline disabled:opacity-50"
              >
                Login here
              </button>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}

export default Signup;

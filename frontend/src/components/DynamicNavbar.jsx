import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from '../contexts/AuthContext';

// SVG icons (same as before)
const MenuIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-7 h-7 text-gray-700"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CloseIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-7 h-7 text-gray-700"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ChevronDownIcon = ({ isOpen }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

export default function DynamicNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const profileRef = useRef(null);

  // Get actual user data or fallbacks
  const userName = user?.empFullname || 
                (user?.username ? 
                  user.username.split('@')[0]
                    .split('.')
                    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
                    .join(' ') 
                  : (isAdmin ? "System Administrator" : "Employee")
                );
const userEmail = user?.empEmail || user?.username || (isAdmin ? "admin@payroll.com" : "employee@company.com");
  const userRole = isAdmin ? "Administrator" : "Employee";
  
  // Generate initials from actual name or username
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2); // Take only first 2 characters

  // Dynamic navigation links based on role
  const adminLinks = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Employees", path: "/admin/employees" },
    { name: "Payroll", path: "/admin/payroll" },
    { name: "Department", path: "/admin/department" },
    { name: "Attendance", path: "/admin/attendance" }
  ];

  const employeeLinks = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Payslips", path: "/payslips" },
    { name: "Attendance", path: "/attendance" },
    { name: "Analytics", path: "/analytics" },
  ];

  const navLinks = isAdmin ? adminLinks : employeeLinks;
  const currentPath = location.pathname;

  useEffect(() => {
    console.log('🔄 Navbar - User:', user);
    console.log('🔄 Navbar - Is Admin:', isAdmin);
    console.log('🔄 Navbar - User Role:', user?.role);
    console.log('🔄 Navbar - User Name:', userName);
    console.log('🔄 Navbar - User Email:', userEmail);
  }, [user, isAdmin, userName, userEmail]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    navigate('/', { replace: true });
  };

  // Don't render navbar if not authenticated
  if (!user) {
    return null;
  }

  return (
    <header className="w-full bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="w-full px-8 sm:px-12 lg:px-20 py-5 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 flex items-center justify-center text-white font-black text-2xl rounded-xl shadow-md ${
            isAdmin ? "bg-purple-700" : "bg-indigo-600"
          }`}>
            {isAdmin ? "A" : "P"}
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {isAdmin ? "PayrollPro Admin" : "PayrollPro"}
          </h1>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center mx-auto text-lg font-semibold gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`relative px-2 py-2 transition-colors duration-300 ${
                currentPath === link.path
                  ? isAdmin ? "text-purple-700" : "text-indigo-700"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              {link.name}
              {currentPath === link.path && (
                <motion.span
                  className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                    isAdmin ? "bg-purple-700" : "bg-indigo-600"
                  }`}
                  layoutId="underline"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Right Section */}
        <div className="flex items-center gap-6">
          {/* Notifications */}
          {/* <motion.button
            title="Notifications"
            className="relative p-2.5 rounded-full hover:bg-gray-100 transition duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 4.5-3 6-3 6h18s-3-1.5-3-6m-4.5 9h3a2 2 0 0 1-3 0" />
            </svg>
            <span className="absolute top-1 right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white shadow-sm"></span>
          </motion.button> */}

          {/* Profile Dropdown */}
          <div className="hidden sm:flex items-center relative" ref={profileRef}>
            <motion.button
              className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              whileHover={{ scale: 1.05 }}
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <div className="flex flex-col text-right leading-tight">
                <span className="text-md font-semibold text-gray-800">{userName}</span>
                <span className="text-xs text-gray-500">{userEmail}</span>
                <span className={`text-xs font-medium mt-1 ${
                  isAdmin ? "text-purple-600" : "text-indigo-600"
                }`}>
                  {userRole}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div
                  className={`w-11 h-11 rounded-full border-2 shadow-md flex items-center justify-center font-bold text-sm ${
                    isAdmin 
                      ? "border-purple-600 bg-purple-100 text-purple-700" 
                      : "border-indigo-500 bg-indigo-100 text-indigo-800"
                  }`}
                  title={`${userName} (${userEmail})`}
                >
                  {userInitials}
                </div>
                <ChevronDownIcon isOpen={isProfileOpen} />
              </div>
            </motion.button>

            {/* Profile Dropdown Menu */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  className="absolute top-full right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* User Info - Enhanced */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-lg ${
                          isAdmin 
                            ? "border-purple-600 bg-purple-100 text-purple-700" 
                            : "border-indigo-500 bg-indigo-100 text-indigo-800"
                        }`}
                      >
                        {userInitials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
                        <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                      </div>
                    </div>
                    <div className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${
                      isAdmin 
                        ? "bg-purple-100 text-purple-700" 
                        : "bg-indigo-100 text-indigo-700"
                    }`}>
                      {userRole}
                    </div>
                  </div>

                  
                  {/* Logout Button */}
                  <div className="border-t border-gray-100 pt-1">
                    <button
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 flex items-center gap-3"
                      onClick={handleLogout}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2.5 rounded-md hover:bg-gray-100 transition duration-200"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? CloseIcon : MenuIcon}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="md:hidden bg-white border-t border-gray-100 shadow-inner px-8 py-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <nav className="flex flex-col gap-1 text-md font-medium">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg transition-all duration-200 ${
                    currentPath === link.path
                      ? `${isAdmin ? "text-purple-700 bg-purple-50" : "text-indigo-700 bg-indigo-50"} font-semibold`
                      : "text-gray-700 hover:bg-gray-50 hover:text-purple-600"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Mobile Profile Section - Enhanced */}
              <div className="mt-4 flex items-center gap-3 border-t pt-4">
                <div
                  className={`w-12 h-12 rounded-full border flex items-center justify-center font-bold text-lg ${
                    isAdmin 
                      ? "border-purple-600 bg-purple-100 text-purple-700" 
                      : "border-indigo-500 bg-indigo-100 text-indigo-800"
                  }`}
                  title={`${userName} (${userEmail})`}
                >
                  {userInitials}
                </div>
                <div className="flex flex-col leading-tight flex-1 min-w-0">
                  <span className="text-md font-semibold text-gray-800 truncate">{userName}</span>
                  <span className="text-xs text-gray-500 truncate">{userEmail}</span>
                  <span className={`text-xs font-medium mt-1 ${
                    isAdmin ? "text-purple-600" : "text-indigo-600"
                  }`}>
                    {userRole}
                  </span>
                </div>
              </div>

              {/* Mobile Menu Items */}
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate(isAdmin ? "/admin/profile" : "/profile");
                }}
                className="mt-3 px-4 py-3 text-gray-700 bg-gray-50 rounded-lg font-medium flex items-center gap-2 justify-center"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                View Profile
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate(isAdmin ? "/admin/settings" : "/settings");
                }}
                className="px-4 py-3 text-gray-700 bg-gray-50 rounded-lg font-medium flex items-center gap-2 justify-center"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>

              {/* Mobile Logout Button */}
              <button
                onClick={handleLogout}
                className="mt-3 px-4 py-3 text-red-600 bg-red-50 rounded-lg font-medium flex items-center gap-2 justify-center"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
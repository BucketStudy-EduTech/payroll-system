import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// For better readability, SVG icons are defined as constants
const MenuIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={2}
    stroke="currentColor"
    className="w-7 h-7 text-gray-700"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 6h16M4 12h16M4 18h16"
    />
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

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userName = "Example User";
  const userRole = "Employee";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join(".");

  const navLinks = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Payslips", path: "/payslips" },
    { name: "Attendance", path: "/attendance" },
    { name: "Analytics", path: "/analytics" },
  ];

  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <header className="w-full bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="w-full px-8 sm:px-12 lg:px-20 py-5 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 flex items-center justify-center bg-indigo-600 text-white font-black text-2xl rounded-xl shadow-md">
            P
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Bucket Study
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
                  ? "text-indigo-700"
                  : "text-gray-600 hover:text-indigo-600"
              }`}
            >
              {link.name}
              {/* ✨ Animated underline for active link */}
              {currentPath === link.path && (
                <motion.span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
                  layoutId="underline" // This makes the underline slide between links
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Right Section: Notification Icon + Profile + Mobile Menu */}
        <div className="flex items-center gap-6">
          {/* ✨ Animated Notification Icon */}
          <motion.button
            title="Notifications"
            className="relative p-2.5 rounded-full hover:bg-gray-100 transition duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg
              width="24" height="24" fill="none" stroke="#475569" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 4.5-3 6-3 6h18s-3-1.5-3-6m-4.5 9h3a2 2 0 0 1-3 0" />
            </svg>
            <span className="absolute top-1 right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white shadow-sm"></span>
          </motion.button>

          {/* ✨ Animated Profile Avatar */}
          <motion.div
            className="hidden sm:flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex flex-col text-right leading-tight">
              <span className="text-md font-semibold text-gray-800">{userName}</span>
              <span className="text-xs text-gray-500">{userRole}</span>
            </div>
            <div
              className="w-11 h-11 rounded-full border-2 border-indigo-500 shadow-md flex items-center justify-center bg-indigo-100 text-indigo-800 font-bold text-sm"
              title={userName}
            >
              {userInitials}
            </div>
          </motion.div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2.5 rounded-md hover:bg-gray-100 transition duration-200"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? CloseIcon : MenuIcon}
          </button>
        </div>
      </div>

      {/* Mobile Menu with Animation */}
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
                      ? "text-indigo-700 bg-indigo-50 font-semibold"
                      : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Mobile Profile */}
              <div className="mt-4 flex items-center gap-3 border-t pt-4">
                <div
                  className="w-10 h-10 rounded-full border border-indigo-500 flex items-center justify-center bg-indigo-100 text-indigo-800 font-bold text-sm"
                  title={userName}
                >
                  {userInitials}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-md font-semibold text-gray-800">{userName}</span>
                  <span className="text-xs text-gray-500">{userRole}</span>
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
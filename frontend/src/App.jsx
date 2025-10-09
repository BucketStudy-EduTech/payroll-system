import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import EmployeeDashboard from "./pages/Dashboard/Employee";
import Payslips from "./pages/Payslips/PayslipViewer.jsx";
import Attendance from "./pages/Attendence/attendence";
import Analytics from "./pages/Analytics/analytics";
import Footer from "./components/Footer/Footer.jsx";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
        <Navbar />
        <div className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<EmployeeDashboard />} />
            <Route path="/payslips" element={<Payslips />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
          {/* FIX 3: Ensure the component is rendered with the correct, imported name */}
          {/* The Footer component should usually go outside the main <div className="flex-1 w-full"> to span the whole width, 
              but placing it here is valid if you only want it on the routes listed above. */}
          <Footer />
        </div>
      </div>
    </Router>
  );
}
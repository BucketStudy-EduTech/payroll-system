import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import EmployeeDashboard from "./pages/Dashboard/Employee";
import Payslips from "./pages/Payslips/PayslipViewer.jsx";
import Attendance from "./pages/Attendence/attendence";
import Analytics from "./pages/Analytics/analytics";
import Footer from "./components/Footer/Footer.jsx";
import Admin from "./pages/Dashboard/Admin.jsx";
import AdminNavbar from "./components/AdminNavbar.jsx";
import AdminDepartment from "./pages/Department/AdminDepartment.jsx";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col">
        <Navbar />
        
        {/*<Admin /> this is the admin dashboard */}
        {/*< AdminNavbar/> this is the admin navbar */}
        {/*<AdminDepartment /> this is the admin department management */}


        <div className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<EmployeeDashboard />} />
            <Route path="/payslips" element={<Payslips />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
          <Footer />
        </div>
      </div>
    </Router>
  );
}
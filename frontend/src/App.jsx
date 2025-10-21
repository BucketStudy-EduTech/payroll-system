import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import AdminDashboard from "./pages/Dashboard/Admin";
import EmployeeDashboard from "./pages/Dashboard/Employee";
import Payslips from "./pages/Payslips/PayslipViewer";
import Attendance from "./pages/Attendence/attendence";
import Analytics from "./pages/Analytics/analytics";
import AdminEmployees from "./pages/Employee Management/AdminEmployees";
import AdminDepartment from "./pages/Department/AdminDepartment";
import DynamicNavbar from "./components/DynamicNavbar";
import Footer from "./components/Footer/Footer";
import Pay from "./pages/PayrollList/payroll_list";

// Simple AppContent without complex logic
function AppContent() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  console.log('AppContent auth state:', { isAuthenticated, isAdmin, loading });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Navbar - only when authenticated */}
      {isAuthenticated && <DynamicNavbar />}
      
      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          {/* Public Route */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Redirect to appropriate dashboard based on role */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              {isAdmin ? <AdminDashboard /> : <EmployeeDashboard />}
            </ProtectedRoute>
          } />
          
          {/* Employee Routes */}
          <Route path="/payslips" element={
            <ProtectedRoute>
              <Payslips />
            </ProtectedRoute>
          } />
          <Route path="/attendance" element={
            <ProtectedRoute>
              <Attendance />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          } />


          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/department" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDepartment />
            </ProtectedRoute>
          } />
          <Route path="/admin/employees" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminEmployees />
            </ProtectedRoute>
          } />
          <Route path="/admin/payrolls" element={   
            <ProtectedRoute requireAdmin={true}>
              <Pay />
            </ProtectedRoute>
          } />  

          {/* Catch-all for admin routes: show 404 or redirect to admin dashboard if not found */}
          <Route path="/admin/*" element={
            isAuthenticated && isAdmin ?
              <Navigate to="/admin/dashboard" replace /> :
              <Navigate to="/" replace />
          } />

          {/* Redirect authenticated users to appropriate dashboard for all other unmatched routes */}
          <Route path="*" element={
            isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              <Navigate to="/" replace />
          } />
        </Routes>
      </main>

      {/* Footer - only when not authenticated */}
      {!isAuthenticated && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
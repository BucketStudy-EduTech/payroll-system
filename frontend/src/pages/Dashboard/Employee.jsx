import React, { useState, useEffect } from "react";
import axios from "axios";
import { DollarSign, Clock, FileText, Calendar, Download, TrendingUp, TrendingDown, User } from "lucide-react";
import { motion } from "framer-motion";

// Map icons
const IconMap = {
  Salary: DollarSign,
  Attendance: Clock,
  Payslips: FileText,
  Credit: Calendar,
  Download: Download,
  TrendingUp: TrendingUp,
  TrendingDown: TrendingDown,
  User: User,
};

// Animation definitions
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 150,
      damping: 20,
    },
  },
};

const tableVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.5,
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export default function EmployeeDashboard() {
  const [payslips, setPayslips] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortAscending, setSortAscending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all dashboard data from backend
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Fetch employee profile info
      const profileResponse = await axios.get('http://localhost:8080/api/employee/profile', { headers });
      const employeeData = profileResponse.data;
      setEmployeeInfo(employeeData);

      // 2. Fetch payroll history (payslips)
      const payrollResponse = await axios.get('http://localhost:8080/api/employee/payroll/history', { headers });
      const payrollData = payrollResponse.data;
      
      // Transform payroll data to payslip format
      const transformedPayslips = payrollData.map(payroll => ({
        id: payroll.payrollId,
        payrollId: payroll.payrollId,
        month: `${payroll.month} ${payroll.year}`,
        basic: parseFloat(payroll.basicSalary) || 0,
        allowances: parseFloat(payroll.allowances) || 0,
        deductions: (parseFloat(payroll.deductions) || 0) + (parseFloat(payroll.taxAmount) || 0),
        netSalary: parseFloat(payroll.netSalary) || 0,
        payDate: `${payroll.year}-${String(getMonthNumber(payroll.month)).padStart(2, '0')}-28`, // Approximate pay date
        attendancePercentage: payroll.attendancePercentage || 0
      }));

      setPayslips(transformedPayslips);

      // 3. Fetch today's attendance
      let attendanceData = null;
      try {
        const attendanceResponse = await axios.get('http://localhost:8080/api/attendance/today', { headers });
        attendanceData = attendanceResponse.data;
      } catch (attendanceError) {
        console.log('No attendance record for today');
      }

      // 4. Fetch analytics data for trends
      let analyticsData = null;
      try {
        const analyticsResponse = await axios.get('http://localhost:8080/api/analytics/employee', { headers });
        analyticsData = analyticsResponse.data;
      } catch (analyticsError) {
        console.log('Analytics endpoint not available');
      }

      // Calculate dashboard metrics
      const calculatedData = calculateDashboardMetrics(
        employeeData, 
        transformedPayslips, 
        attendanceData, 
        analyticsData
      );
      
      setDashboardData(calculatedData);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard data');
      
      // Set fallback data
      setDashboardData(getFallbackDashboardData());
      setPayslips(getFallbackPayslips());
    } finally {
      setLoading(false);
    }
  };

  // Helper function to convert month name to number
  const getMonthNumber = (monthName) => {
    const months = {
      'JANUARY': 1, 'FEBRUARY': 2, 'MARCH': 3, 'APRIL': 4, 'MAY': 5, 'JUNE': 6,
      'JULY': 7, 'AUGUST': 8, 'SEPTEMBER': 9, 'OCTOBER': 10, 'NOVEMBER': 11, 'DECEMBER': 12
    };
    return months[monthName?.toUpperCase()] || 1;
  };

  // Calculate dashboard metrics from real data
  const calculateDashboardMetrics = (employee, payslips, attendance, analytics) => {
    // Get current month payslip
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('en-US', { month: 'long' }).toUpperCase();
    const currentYear = currentDate.getFullYear();
    
    const currentPayslip = payslips.find(p => 
      p.month.includes(currentMonth) && p.month.includes(currentYear.toString())
    );

    // Calculate attendance rate from analytics or use default
    let attendanceRate = 95.0;
    let attendanceTrend = "up";
    
    if (analytics?.currentMonthStats) {
      attendanceRate = analytics.currentMonthStats.attendancePercentage || 95.0;
      // Simple trend calculation - compare with previous month
      attendanceTrend = analytics.currentMonthStats.attendancePercentage > 90 ? "up" : "down";
    }

    // Calculate salary trend
    let salaryTrend = "up";
    let salaryChange = 0;
    
    if (payslips.length >= 2) {
      const recentPayslips = [...payslips].sort((a, b) => new Date(b.payDate) - new Date(a.payDate));
      if (recentPayslips.length >= 2) {
        const currentSalary = recentPayslips[0].netSalary;
        const previousSalary = recentPayslips[1].netSalary;
        salaryChange = ((currentSalary - previousSalary) / previousSalary) * 100;
        salaryTrend = salaryChange >= 0 ? "up" : "down";
      }
    }

    // Calculate dates
    const lastCreditDate = payslips.length > 0 
      ? new Date([...payslips].sort((a, b) => new Date(b.payDate) - new Date(a.payDate))[0].payDate)
      : new Date();

    const nextCreditDate = new Date();
    nextCreditDate.setDate(30); // Approximate next pay date

    return {
      currentSalary: currentPayslip?.netSalary || (employee?.empCtc ? employee.empCtc / 12 : 0),
      attendanceRate: attendanceRate,
      totalPayslips: payslips.length,
      lastCreditDate: lastCreditDate.toISOString(),
      nextCreditDate: nextCreditDate.toISOString(),
      salaryTrend: salaryTrend,
      attendanceTrend: attendanceTrend,
      salaryChange: Math.abs(salaryChange).toFixed(1),
      employeeInfo: {
        name: employee?.empFullname || 'Employee Name',
        department: employee?.department?.deptName || 'Department',
        position: employee?.empPosition || 'Position'
      }
    };
  };

  // Fallback data in case API fails
  const getFallbackDashboardData = () => ({
    currentSalary: 23000,
    attendanceRate: 95.0,
    totalPayslips: 4,
    lastCreditDate: "2025-09-05",
    nextCreditDate: "2025-09-30",
    salaryTrend: "up",
    attendanceTrend: "down",
    salaryChange: 3.5,
    employeeInfo: {
      name: "Employee Name",
      department: "Department",
      position: "Position"
    }
  });

  const getFallbackPayslips = () => [
    { id: 1, month: "APRIL 2025", basic: 20000, allowances: 5000, deductions: 2000, netSalary: 23000, payDate: "2025-04-30" },
    { id: 2, month: "MARCH 2025", basic: 20000, allowances: 4000, deductions: 1800, netSalary: 22200, payDate: "2025-03-31" },
    { id: 3, month: "FEBRUARY 2025", basic: 20000, allowances: 4500, deductions: 1900, netSalary: 22600, payDate: "2025-02-28" },
    { id: 4, month: "JANUARY 2025", basic: 20000, allowances: 4200, deductions: 1500, netSalary: 22700, payDate: "2025-01-31" },
  ];

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Sort payslips by date
  const handleSortByDate = () => {
    const sorted = [...payslips].sort((a, b) => {
      const dateA = new Date(a.payDate);
      const dateB = new Date(b.payDate);
      return sortAscending ? dateA - dateB : dateB - dateA;
    });
    setPayslips(sorted);
    setSortAscending(!sortAscending);
  };

  // Filter by search
  const filteredPayslips = payslips.filter((p) =>
    p.month.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Download single payslip
  const handleDownloadPayslip = async (payslipId, month) => {
    try {
      const token = localStorage.getItem('token');
      
      // Use the employee-specific download endpoint
      const response = await axios.get(
        `http://localhost:8080/api/employee/payroll/${payslipId}/download`,
        {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          responseType: 'blob'
        }
      );
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Create filename
      const filename = `payslip-${employeeInfo?.empFullname || 'employee'}-${month.replace(' ', '-')}.pdf`;
      link.setAttribute('download', filename);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('Error downloading payslip:', err);
      
      if (err.response?.status === 403) {
        alert('Access denied: You cannot download this payslip');
      } else if (err.response?.status === 404) {
        alert('Payslip not found');
      } else {
        alert(`Failed to download payslip for ${month}. Please try again.`);
      }
    }
  };

  // Batch Download Handler - Frontend simulation since backend might not have this
  const handleBatchDownload = async () => {
    if (filteredPayslips.length === 0) {
      alert("No payslips to download.");
      return;
    }

    try {
      // Since batch download might not be implemented, download individually
      for (const payslip of filteredPayslips) {
        await handleDownloadPayslip(payslip.payrollId || payslip.id, payslip.month);
        // Add small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      alert(`Downloaded ${filteredPayslips.length} payslips successfully!`);
      
    } catch (err) {
      console.error('Error in batch download:', err);
      alert('Some payslips failed to download. Please try downloading individually.');
    }
  };

  // KPI Card Component
  const KPICard = ({ title, value, icon, color, status, description }) => {
    const IconComponent = IconMap[icon];
    const TrendIcon = status === "up" ? IconMap.TrendingUp : IconMap.TrendingDown;
    
    return (
      <motion.div
        className="bg-white p-6 rounded-xl shadow hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 border border-gray-100"
        variants={itemVariants}
      >
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</h3>
            <div className={`text-3xl font-extrabold mt-1 text-${color}-700 transition-all duration-500`}>
              {value}
            </div>
          </div>
          <div className={`p-3 rounded-full bg-${color}-100 text-${color}-600`}>
            {IconComponent && <IconComponent className="w-6 h-6" />}
          </div>
        </div>
        {description && (
          <p className="text-xs text-gray-500 mt-3 flex items-center">
            {status && (
              <TrendIcon className={`w-3 h-3 mr-1 ${
                status === "up" ? "text-green-500" : "text-red-500"
              }`} />
            )}
            {description}
          </p>
        )}
      </motion.div>
    );
  };

  if (loading) {
    return (
      <main className="flex justify-center w-full bg-gray-50 min-h-screen py-12">
        <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading dashboard...</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex justify-center w-full bg-gray-50 min-h-screen py-12">
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Employee Dashboard
              {dashboardData?.employeeInfo?.name && ` - ${dashboardData.employeeInfo.name}`}
            </h1>
            <p className="text-md text-gray-600 mt-1">
              {dashboardData?.employeeInfo?.department && `${dashboardData.employeeInfo.department} • ${dashboardData.employeeInfo.position}`}
            </p>
            {employeeInfo && (
              <p className="text-sm text-gray-500 mt-1">
                Employee ID: EMP{employeeInfo.empId?.toString().padStart(3, '0')} • 
                CTC: {formatCurrency(employeeInfo.empCtc)}
              </p>
            )}
            {error && (
              <p className="text-sm text-red-500 mt-2">{error}</p>
            )}
          </div>
          <button 
            onClick={handleBatchDownload}
            className="mt-4 sm:mt-0 bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition duration-300 shadow-lg whitespace-nowrap flex items-center"
            disabled={filteredPayslips.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Batch Download ({filteredPayslips.length})
          </button>
        </div>

        {/* KPI Cards */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <KPICard
            title="NET SALARY (CURRENT MONTH)"
            value={formatCurrency(dashboardData?.currentSalary)}
            icon="Salary"
            color="indigo"
            status={dashboardData?.salaryTrend}
            description={dashboardData?.salaryChange ? `${dashboardData.salaryChange}% from last month` : "Current month salary"}
          />
          <KPICard
            title="ATTENDANCE RATE (YTD)"
            value={`${dashboardData?.attendanceRate || 0}%`}
            icon="Attendance"
            color="green"
            status={dashboardData?.attendanceTrend}
            description={dashboardData?.attendanceTrend === "down" ? "Requires improvement" : "Good performance"}
          />
          <KPICard
            title="TOTAL PAYSLIPS ISSUED"
            value={`${payslips.length} Documents`}
            icon="Payslips"
            color="yellow"
            status="up"
            description="All your payroll records"
          />
          <KPICard
            title="LAST CREDIT DATE"
            value={formatDate(dashboardData?.lastCreditDate)}
            icon="Credit"
            color="gray"
            status=""
            description={dashboardData?.nextCreditDate ? `Next credit: ${formatDate(dashboardData.nextCreditDate)}` : "Payment history"}
          />
        </motion.div>

        {/* Payslip Table */}
        <motion.div 
          className="bg-white p-8 rounded-xl shadow-lg border border-gray-100"
          variants={tableVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Payment Statement History</h2>
            <div className="flex items-center space-x-3 mt-3 sm:mt-0">
              <input
                type="text"
                placeholder="Search by month..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 transition duration-300"
              />
              <button
                onClick={handleSortByDate}
                className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition duration-300 flex items-center"
              >
                Sort By Date {sortAscending ? "↑" : "↓"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider w-1/6">Period</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Basic Salary</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Allowances</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Deductions</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">NET SALARY</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-center w-1/6">Action</th>
                </tr>
              </thead>
              <tbody className="transition-all duration-500">
                {filteredPayslips.length > 0 ? (
                  filteredPayslips.map((p) => (
                    <tr
                      key={p.id || p.month}
                      className="border-t border-gray-100 hover:bg-indigo-50/50 transition-all duration-500"
                    >
                      <td className="p-4 text-gray-800 font-semibold">{p.month}</td>
                      <td className="p-4 text-gray-600 text-right">{formatCurrency(p.basic)}</td>
                      <td className="p-4 text-green-600 text-right">+{formatCurrency(p.allowances)}</td>
                      <td className="p-4 text-red-600 text-right">-{formatCurrency(p.deductions)}</td>
                      <td className="p-4 text-indigo-700 font-extrabold text-right">{formatCurrency(p.netSalary)}</td>
                      <td className="p-4 text-center">
                        <button
                          className="flex items-center justify-center mx-auto text-indigo-600 hover:text-indigo-800 font-medium text-xs uppercase tracking-wider transition duration-300"
                          onClick={() => handleDownloadPayslip(p.payrollId || p.id, p.month)}
                          title={`Download statement for ${p.month}`}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-gray-100">
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      {payslips.length === 0 ? "No payslips available." : "No payslips found matching your search."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="mt-8 flex justify-between items-center pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-600">
              Displaying {filteredPayslips.length} of {payslips.length} records.
            </p>
            <button 
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition duration-300 flex items-center"
              onClick={fetchDashboardData}
            >
              <IconMap.TrendingUp className="w-4 h-4 mr-1" />
              Refresh Data
            </button>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
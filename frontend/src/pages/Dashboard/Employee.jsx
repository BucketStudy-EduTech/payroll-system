import React, { useState } from "react";
import { DollarSign, Clock, FileText, Calendar, Download } from "lucide-react";
// 1. Import motion for animation
import { motion } from "framer-motion"; 

// Map icons
const IconMap = {
  Salary: DollarSign,
  Attendance: Clock,
  Payslips: FileText,
  Credit: Calendar,
  Download: Download,
};

// Sample dynamic data
const initialPayslips = [
  { month: "Apr 2025", basic: 20000, allowances: 5000, deductions: 2000, netSalary: 23000 },
  { month: "Mar 2025", basic: 20000, allowances: 4000, deductions: 1800, netSalary: 22200 },
  { month: "Feb 2025", basic: 20000, allowances: 4500, deductions: 1900, netSalary: 22600 },
  { month: "Jan 2025", basic: 20000, allowances: 4200, deductions: 1500, netSalary: 22700 },
];

// Animation definitions
// Stagger animation for the KPI Cards grid
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Delay between each child animation
      delayChildren: 0.2,   // Delay before starting the first child
    },
  },
};

// Animation for individual KPI Cards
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

// Animation for the Payslip Table container
const tableVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.5, // Start after KPI cards finish
      duration: 0.6,
      ease: "easeOut",
    },
  },
};


export default function EmployeeDashboard() {
  const [payslips, setPayslips] = useState(initialPayslips);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortAscending, setSortAscending] = useState(false);

  // Format currency
  const formatCurrency = (amount) => `₹${amount.toLocaleString("en-IN")}`;

  // Sort payslips by date
  const handleSortByDate = () => {
    const sorted = [...payslips].sort((a, b) => {
      const dateA = new Date(a.month + " 01");
      const dateB = new Date(b.month + " 01");
      return sortAscending ? dateA - dateB : dateB - dateA;
    });
    setPayslips(sorted);
    setSortAscending(!sortAscending);
  };

  // Filter by search
  const filteredPayslips = payslips.filter((p) =>
    p.month.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Batch Download Handler
  const handleBatchDownload = () => {
    if (filteredPayslips.length === 0) {
      alert("No payslips to download.");
      return;
    }
    const months = filteredPayslips.map(p => p.month).join(", ");
    console.log(`Simulating batch download for: ${months}`);
    alert(`Initiating batch download for ${filteredPayslips.length} payslips: ${months}`);
  };

  // KPI Card Component (now uses motion.div and itemVariants)
  const KPICard = ({ title, value, icon, color, status, description }) => {
    const IconComponent = IconMap[icon];
    return (
      <motion.div
        className="bg-white p-6 rounded-xl shadow hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 border border-gray-100"
        variants={itemVariants} // Applies individual item animation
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
            {status === "up" && <span className="text-green-500 mr-1">▲</span>}
            {status === "down" && <span className="text-red-500 mr-1">▼</span>}
            {description}
          </p>
        )}
      </motion.div>
    );
  };

  return (
    <main className="flex justify-center w-full bg-gray-50 min-h-screen py-12">
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header (No animation needed, should be static) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employee Dashboard</h1>
            <p className="text-md text-gray-600 mt-1">Review your payroll and attendance metrics.</p>
          </div>
          <button 
            onClick={handleBatchDownload}
            className="mt-4 sm:mt-0 bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition duration-300 shadow-lg whitespace-nowrap"
          >
            Batch Payslip Download
          </button>
        </div>

        {/* 2. KPI Cards - Applied container animation for staggered effect */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Each KPICard will use the itemVariants prop */}
          <KPICard
            title="NET SALARY (CURRENT MONTH)"
            value={formatCurrency(payslips[0].netSalary)}
            icon="Salary"
            color="indigo"
            status="up"
            description="3.5% higher than previous month"
          />
          <KPICard
            title="ATTENDANCE RATE (YTD)"
            value="95.0%"
            icon="Attendance"
            color="green"
            status="down"
            description="Requires manager approval"
          />
          <KPICard
            title="TOTAL PAYSLIPS ISSUED"
            value={`${payslips.length} Documents`}
            icon="Payslips"
            color="yellow"
            status="up"
            description="Up-to-date as of current quarter"
          />
          <KPICard
            title="LAST CREDIT DATE"
            value="Sep 5, 2025"
            icon="Credit"
            color="gray"
            status=""
            description="Next credit scheduled for Sep 30, 2025"
          />
        </motion.div>

        {/* 3. Payslip Table - Applied motion.div for simple slide-in animation */}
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
                className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition duration-300"
              >
                Sort By Date {sortAscending ? "▲" : "▼"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider w-1/6">Period</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Gross Pay</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Allowances</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">Deductions</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-right w-1/6">NET REMITTANCE</th>
                  <th className="p-4 font-bold text-gray-700 uppercase tracking-wider text-center w-1/6">Action</th>
                </tr>
              </thead>
              <tbody className="transition-all duration-500">
                {filteredPayslips.length > 0 ? (
                  filteredPayslips.map((p) => (
                    <tr
                      key={p.month}
                      className="border-t border-gray-100 hover:bg-indigo-50/50 transition-all duration-500"
                    >
                      <td className="p-4 text-gray-800 font-semibold">{p.month}</td>
                      <td className="p-4 text-gray-600 text-right">{formatCurrency(p.basic + p.allowances)}</td>
                      <td className="p-4 text-gray-600 text-right">{formatCurrency(p.allowances)}</td>
                      <td className="p-4 text-red-600 text-right">({formatCurrency(p.deductions)})</td>
                      <td className="p-4 text-indigo-700 font-extrabold text-right">{formatCurrency(p.netSalary)}</td>
                      <td className="p-4 text-center">
                        <button
                          className="flex items-center justify-center mx-auto text-indigo-600 hover:text-indigo-800 font-medium text-xs uppercase tracking-wider transition duration-300"
                          onClick={() => alert(`Downloading ${p.month} statement.`)}
                          title={`Download statement for ${p.month}`}
                        >
                          <IconMap.Download className="w-4 h-4 mr-1" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-gray-100">
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      No payslips found matching your search.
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
            <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition duration-300">
              View Comprehensive History &rarr;
            </button>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
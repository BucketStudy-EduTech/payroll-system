import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Icons
const SearchIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const DownloadIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;
const FileTextIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>;
const CheckCircleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>;
const CalendarIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const FilterIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>;

// Enhanced Mock Data
const generateMockHistory = () => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const currentYear = new Date().getFullYear();
  
  return months.map((month, index) => ({
    id: index + 1,
    month: `${month} ${currentYear}`,
    netSalary: `₹${(45000 + Math.random() * 5000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
    status: index < 10 ? 'Done' : 'Pending',
    date: new Date(currentYear, index, 1),
    basic: `₹${(27000 + Math.random() * 3000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
    allowances: `₹${(11000 + Math.random() * 2000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
    deductions: `₹${(4500 + Math.random() * 1000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
    tax: `₹${(1500 + Math.random() * 500).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
    bankAc: `****${8790 + index}`,
    paidOn: `${index + 1} ${month} ${currentYear}`,
  }));
};

const mockHistory = generateMockHistory();

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5
    }
  }
};

const previewVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30
    }
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: 0.2
    }
  }
};

const PayslipPreviewCard = ({ payslip, isLoading, onDownload }) => {
  const calculateNetSalary = (payslip) => {
    if (!payslip) return '₹0';
    const basic = parseInt(payslip.basic.replace(/[^0-9]/g, ''));
    const allowances = parseInt(payslip.allowances.replace(/[^0-9]/g, ''));
    const deductions = parseInt(payslip.deductions.replace(/[^0-9]/g, ''));
    const tax = parseInt(payslip.tax.replace(/[^0-9]/g, ''));
    return `₹${(basic + allowances - deductions - tax).toLocaleString()}`;
  };

  if (isLoading) {
    return (
      <motion.div
        variants={previewVariants}
        initial="hidden"
        animate="visible"
        className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner"
      >
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
          <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
            <div className="h-4 bg-gray-300 rounded"></div>
            <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (!payslip) {
    return (
      <motion.div
        variants={previewVariants}
        initial="hidden"
        animate="visible"
        className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner flex items-center justify-center h-64"
      >
        <div className="text-center text-gray-500">
          <FileTextIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Select a payslip to preview</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={previewVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      key={payslip.id}
      id="payslip-preview"
      className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner hover:bg-gray-200"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-700">Payslip Preview - {payslip.month}</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onDownload}
          className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Download PDF</span>
        </motion.button>
      </div>

      {/* Payslip Content - Optimized for PDF */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-300 payslip-content hover:shadow-gray-200">
        {/* Header */}
        <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">B</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">BucketStudy</h2>
              <p className="text-sm text-gray-600">Monthly Payslip Statement</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-500">Payment Date</p>
            <p className="text-lg font-semibold text-gray-800">{payslip.paidOn}</p>
          </div>
        </div>

        {/* Employee Details */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">Employee Details</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium text-gray-700">Name:</span> Dishank M.</p>
              <p><span className="font-medium text-gray-700">Department:</span> Information Technology</p>
              <p><span className="font-medium text-gray-700">Employee ID:</span> EMP023</p>
              <p><span className="font-medium text-gray-700">Bank Account:</span> {payslip.bankAc}</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">Payment Period</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium text-gray-700">Month:</span> {payslip.month}</p>
              <p><span className="font-medium text-gray-700">Status:</span> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  payslip.status === 'Done' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {payslip.status}
                </span>
              </p>
              <p><span className="font-medium text-gray-700">PAN:</span> ABCDE1234F</p>
            </div>
          </div>
        </div>

        {/* Salary Breakdown */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Salary Breakdown</h4>
          <div className="grid grid-cols-2 gap-8">
            {/* Earnings */}
            <div>
              <h5 className="text-sm font-semibold text-green-600 mb-2">EARNINGS</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Basic Salary</span>
                  <span className="font-semibold">{payslip.basic}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>House Rent Allowance</span>
                  <span className="font-semibold">{payslip.allowances}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Conveyance Allowance</span>
                  <span className="font-semibold">₹1,600</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Medical Allowance</span>
                  <span className="font-semibold">₹1,250</span>
                </div>
                <div className="flex justify-between border-t border-gray-300 pt-2 font-semibold">
                  <span>Total Earnings</span>
                  <span className="text-green-600">
                    ₹{(parseInt(payslip.basic.replace(/[^0-9]/g, '')) + parseInt(payslip.allowances.replace(/[^0-9]/g, '')) + 1600 + 1250).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Deductions */}
            <div>
              <h5 className="text-sm font-semibold text-red-600 mb-2">DEDUCTIONS</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Professional Tax</span>
                  <span className="font-semibold">{payslip.tax}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Provident Fund</span>
                  <span className="font-semibold">{payslip.deductions}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Income Tax</span>
                  <span className="font-semibold">₹2,100</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Insurance</span>
                  <span className="font-semibold">₹850</span>
                </div>
                <div className="flex justify-between border-t border-gray-300 pt-2 font-semibold">
                  <span>Total Deductions</span>
                  <span className="text-red-600">
                    ₹{(parseInt(payslip.tax.replace(/[^0-9]/g, '')) + parseInt(payslip.deductions.replace(/[^0-9]/g, '')) + 2100 + 850).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Net Salary Highlight */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm opacity-90 uppercase tracking-wide">Net Salary Payable</p>
              <p className="text-3xl font-bold mt-1">{calculateNetSalary(payslip)}</p>
              <p className="text-sm opacity-90 mt-2">Amount transferred to your bank account</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 opacity-90" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-300 text-xs text-gray-500">
          <div>
            <p className="font-medium">This is a computer-generated document</p>
            <p>No physical signature required</p>
          </div>
          <div className="text-right">
            <p>Generated on: {new Date().toLocaleDateString('en-IN')}</p>
            <p className="font-medium">COMAGO HR Management System</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const PayslipViewer = () => {
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [filteredHistory, setFilteredHistory] = useState(mockHistory);
  const [monthFilter, setMonthFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Available filters
  const months = ['All', 'January', 'February', 'March', 'April', 'May', 'June', 
                 'July', 'August', 'September', 'October', 'November', 'December'];
  const years = ['All', '2025', '2024', '2023'];
  const statuses = ['All', 'Done', 'Pending'];

  // Filter and sort data
  useEffect(() => {
    let filtered = [...mockHistory];
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.month.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.netSalary.includes(searchTerm)
      );
    }
    
    if (monthFilter !== 'All') {
      filtered = filtered.filter(item => item.month.includes(monthFilter));
    }
    
    if (yearFilter !== 'All') {
      filtered = filtered.filter(item => item.month.includes(yearFilter));
    }
    
    if (statusFilter !== 'All') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'salary':
          return parseInt(b.netSalary.replace(/[^0-9]/g, '')) - parseInt(a.netSalary.replace(/[^0-9]/g, ''));
        case 'month':
          return a.month.localeCompare(b.month);
        default:
          return 0;
      }
    });
    
    setFilteredHistory(filtered);
  }, [monthFilter, yearFilter, statusFilter, sortBy, searchTerm]);

  const handlePayslipSelect = async (payslip) => {
    setIsLoading(true);
    setSelectedPayslip(null);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setSelectedPayslip(payslip);
    setIsLoading(false);
  };

  const downloadPayslipPDF = async () => {
    if (!selectedPayslip) return;
    
    setIsDownloading(true);
    
    try {
      // Dynamically import the libraries only when needed
      const { jsPDF } = await import('jspdf');
      const html2canvas = await import('html2canvas');
      
      const element = document.querySelector('.payslip-content');
      
      if (!element) {
        console.error('Payslip content element not found');
        return;
      }

      const canvas = await html2canvas.default(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`payslip-${selectedPayslip.month.replace(' ', '-').toLowerCase()}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadAllPayslips = async () => {
    // Simple implementation for demo
    if (filteredHistory.length === 0) {
      alert('No payslips available to download');
      return;
    }
    
    alert(`This would download ${filteredHistory.length} payslips as a ZIP file in production. For now, please download individual payslips.`);
  };

  const clearFilters = () => {
    setMonthFilter('All');
    setYearFilter('All');
    setStatusFilter('All');
    setSortBy('date');
    setSearchTerm('');
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-8 font-inter"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header
          variants={itemVariants}
          className="bg-white p-6 rounded-2xl shadow-xl mb-8 border border-gray-200"
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg"
              >
                <FileTextIcon className="w-8 h-8 text-white" />
              </motion.div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">My Payslips</h1>
                <p className="text-gray-600 mt-1">View and download your salary slips</p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadAllPayslips}
              className="flex items-center space-x-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-semibold py-3 px-6 rounded-xl shadow-lg"
            >
              <DownloadIcon className="w-5 h-5" />
              <span>Download All PDFs</span>
            </motion.button>
          </div>
        </motion.header>

        {/* Filters and Search */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-gray-200"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Payslips
              </label>
              <div className="relative">
                <SearchIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by month or amount..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                />
              </div>
            </div>

            {/* Month Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month
              </label>
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
              >
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>

            {/* Year Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* Clear Filters */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearFilters}
              className="px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Clear All
            </motion.button>
          </div>

          {/* Sort Options */}
          <div className="flex items-center space-x-4 mt-6 pt-4 border-t border-gray-200">
            <FilterIcon className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            {['date', 'salary', 'month'].map((sortOption) => (
              <button
                key={sortOption}
                onClick={() => setSortBy(sortOption)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  sortBy === sortOption
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {sortOption.charAt(0).toUpperCase() + sortOption.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* History Table */}
          <motion.div
            variants={itemVariants}
            className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Payslip History</h2>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {filteredHistory.length} payslips
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider rounded-l-xl">
                      Month
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider">
                      Net Salary
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-indigo-700 uppercase tracking-wider rounded-r-xl">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <AnimatePresence>
                    {filteredHistory.map((item) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        whileHover={{ backgroundColor: "rgba(243, 244, 246, 0.5)" }}
                        className="transition-colors duration-200 cursor-pointer"
                        onClick={() => handlePayslipSelect(item)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <CalendarIcon className="w-4 h-4 text-indigo-500" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {item.month}
                              </div>
                              <div className="text-xs text-gray-500">
                                Paid on {item.paidOn}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {item.netSalary}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            item.status === 'Done' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePayslipSelect(item);
                            }}
                            className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-white bg-indigo-500 hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                            aria-label="View Payslip"
                          >
                            <SearchIcon className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPayslip(item);
                              setTimeout(() => downloadPayslipPDF(), 100);
                            }}
                            className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-indigo-500 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                            aria-label="Download PDF"
                          >
                            <DownloadIcon className="w-4 h-4" />
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              
              {filteredHistory.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 text-gray-500"
                >
                  <FileTextIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No payslips found matching your criteria</p>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Preview Section */}
          <div className="xl:col-span-1">
            <AnimatePresence mode="wait">
              <PayslipPreviewCard 
                payslip={selectedPayslip} 
                isLoading={isLoading}
                onDownload={downloadPayslipPDF}
              />
            </AnimatePresence>
            
            {/* Download Status */}
            {isDownloading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-center"
              >
                <p>Generating PDF... Please wait</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PayslipViewer;
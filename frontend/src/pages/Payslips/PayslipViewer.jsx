import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Icons
const SearchIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const DownloadIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;
const FileTextIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>;
const CheckCircleIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>;
const CalendarIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const RefreshIcon = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>;

// PDF Template Component
const PDFTemplate = React.forwardRef(({ payslip, employeeInfo }, ref) => {
  const calculateTotalEarnings = (payslip) => {
    if (!payslip) return 0;
    const basic = parseFloat(payslip.basicSalary) || 0;
    const allowances = parseFloat(payslip.allowances) || 0;
    return basic + allowances;
  };

  const calculateTotalDeductions = (payslip) => {
    if (!payslip) return 0;
    const deductions = parseFloat(payslip.deductions) || 0;
    const tax = parseFloat(payslip.taxAmount) || 0;
    return deductions + tax;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div ref={ref} className="p-8 bg-white" style={{ width: '210mm', minHeight: '297mm' }}>
      {/* Header */}
      <div className="flex justify-between items-start mb-8 pb-4 border-b-2 border-gray-800">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">C</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">COMAGO</h1>
            <p className="text-lg text-gray-600">Monthly Payslip Statement</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-500">Payment Date</p>
          <p className="text-xl font-semibold text-gray-900">
            {new Date().getDate()} {payslip.month} {payslip.year}
          </p>
        </div>
      </div>

      {/* Employee and Payment Details */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-lg font-bold text-gray-700 mb-3 border-b border-gray-300 pb-1">Employee Details</h3>
          <div className="space-y-2 text-sm">
            <p><span className="font-semibold text-gray-700">Name:</span> {employeeInfo?.empFullname || 'N/A'}</p>
            <p><span className="font-semibold text-gray-700">Department:</span> {employeeInfo?.empDepartment || 'N/A'}</p>
            <p><span className="font-semibold text-gray-700">Employee ID:</span> EMP{employeeInfo?.empId?.toString().padStart(3, '0') || 'N/A'}</p>
            <p><span className="font-semibold text-gray-700">Position:</span> {employeeInfo?.empPosition || 'N/A'}</p>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-700 mb-3 border-b border-gray-300 pb-1">Payment Details</h3>
          <div className="space-y-2 text-sm">
            <p><span className="font-semibold text-gray-700">Pay Period:</span> {payslip.month} {payslip.year}</p>
            <p><span className="font-semibold text-gray-700">Status:</span> {payslip.netSalary > 0 ? 'Paid' : 'Pending'}</p>
            <p><span className="font-semibold text-gray-700">Attendance:</span> {(payslip.attendancePercentage || 0).toFixed(1)}%</p>
            <p><span className="font-semibold text-gray-700">Annual CTC:</span> {formatCurrency(employeeInfo?.empCtc)}</p>
          </div>
        </div>
      </div>

      {/* Salary Breakdown */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-gray-700 mb-4 border-b border-gray-300 pb-1">Salary Breakdown</h3>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <h4 className="text-md font-semibold text-green-700 mb-3">EARNINGS</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span>Basic Salary</span>
                <span className="font-semibold">{formatCurrency(payslip.basicSalary)}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span>Allowances</span>
                <span className="font-semibold">{formatCurrency(payslip.allowances)}</span>
              </div>
              <div className="flex justify-between border-t-2 border-gray-400 pt-3 font-bold text-lg">
                <span>Total Earnings</span>
                <span className="text-green-700">
                  {formatCurrency(calculateTotalEarnings(payslip))}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-semibold text-red-700 mb-3">DEDUCTIONS</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span>Tax Deductions</span>
                <span className="font-semibold">{formatCurrency(payslip.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200 pb-2">
                <span>Other Deductions</span>
                <span className="font-semibold">{formatCurrency(payslip.deductions)}</span>
              </div>
              <div className="flex justify-between border-t-2 border-gray-400 pt-3 font-bold text-lg">
                <span>Total Deductions</span>
                <span className="text-red-700">
                  {formatCurrency(calculateTotalDeductions(payslip))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Net Salary Section */}
      <div className="bg-indigo-600 rounded-lg p-6 text-white mb-8">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm opacity-90 uppercase tracking-wide">Net Salary Payable</p>
            <p className="text-4xl font-bold mt-2">{formatCurrency(payslip.netSalary)}</p>
            <p className="text-sm opacity-90 mt-3">
              {payslip.netSalary > 0 
                ? 'Amount transferred to your bank account' 
                : 'Pending payment processing'
              }
            </p>
          </div>
          <CheckCircleIcon className="w-16 h-16 opacity-90" />
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center pt-6 border-t-2 border-gray-400 text-sm text-gray-600">
        <div>
          <p className="font-semibold">This is a computer-generated document</p>
          <p>No physical signature required</p>
        </div>
        <div className="text-right">
          <p>Generated on: {new Date().toLocaleDateString('en-IN')}</p>
          <p className="font-semibold">COMAGO HR Management System</p>
        </div>
      </div>
    </div>
  );
});

const PayslipPreviewCard = ({ payslip, isLoading, onDownload, employeeInfo, isDownloading }) => {
  const calculateTotalEarnings = (payslip) => {
    if (!payslip) return 0;
    const basic = parseFloat(payslip.basicSalary) || 0;
    const allowances = parseFloat(payslip.allowances) || 0;
    return basic + allowances;
  };

  const calculateTotalDeductions = (payslip) => {
    if (!payslip) return 0;
    const deductions = parseFloat(payslip.deductions) || 0;
    const tax = parseFloat(payslip.taxAmount) || 0;
    return deductions + tax;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
          <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
            <div className="h-4 bg-gray-300 rounded"></div>
            <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!payslip) {
    return (
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner flex items-center justify-center h-64">
        <div className="text-center text-gray-500">
          <FileTextIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Select a payslip to preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-700">
          Payslip - {payslip.month} {payslip.year}
        </h3>
        <button
          onClick={() => onDownload(payslip)}
          disabled={isDownloading}
          className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:bg-green-300 disabled:cursor-not-allowed"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>{isDownloading ? 'Generating PDF...' : 'Download PDF'}</span>
        </button>
      </div>

      {/* This is the content that will be converted to PDF */}
      <div id="payslip-content" className="bg-white p-6 rounded-lg shadow-md border border-gray-300">
        {/* Same content as before, but now it will be used for PDF generation */}
        <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">COMAGO</h2>
              <p className="text-sm text-gray-600">Monthly Payslip Statement</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-500">Payment Date</p>
            <p className="text-lg font-semibold text-gray-800">
              {new Date().getDate()} {payslip.month} {payslip.year}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">Employee Details</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium text-gray-700">Name:</span> {employeeInfo?.empFullname || 'N/A'}</p>
              <p><span className="font-medium text-gray-700">Department:</span> {employeeInfo?.empDepartment || 'N/A'}</p>
              <p><span className="font-medium text-gray-700">Employee ID:</span> EMP{employeeInfo?.empId?.toString().padStart(3, '0') || 'N/A'}</p>
              <p><span className="font-medium text-gray-700">Position:</span> {employeeInfo?.empPosition || 'N/A'}</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">Payment Details</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium text-gray-700">Pay Period:</span> {payslip.month} {payslip.year}</p>
              <p><span className="font-medium text-gray-700">Status:</span> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  payslip.netSalary > 0 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {payslip.netSalary > 0 ? 'Paid' : 'Pending'}
                </span>
              </p>
              <p><span className="font-medium text-gray-700">Attendance:</span> {(payslip.attendancePercentage || 0).toFixed(1)}%</p>
              <p><span className="font-medium text-gray-700">Annual CTC:</span> {formatCurrency(employeeInfo?.empCtc)}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Salary Breakdown</h4>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h5 className="text-sm font-semibold text-green-600 mb-2">EARNINGS</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Basic Salary</span>
                  <span className="font-semibold">{formatCurrency(payslip.basicSalary)}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Allowances</span>
                  <span className="font-semibold">{formatCurrency(payslip.allowances)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-300 pt-2 font-semibold">
                  <span>Total Earnings</span>
                  <span className="text-green-600">
                    {formatCurrency(calculateTotalEarnings(payslip))}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-semibold text-red-600 mb-2">DEDUCTIONS</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Tax Deductions</span>
                  <span className="font-semibold">{formatCurrency(payslip.taxAmount)}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span>Other Deductions</span>
                  <span className="font-semibold">{formatCurrency(payslip.deductions)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-300 pt-2 font-semibold">
                  <span>Total Deductions</span>
                  <span className="text-red-600">
                    {formatCurrency(calculateTotalDeductions(payslip))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-indigo-600 rounded-lg p-6 text-white mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm opacity-90 uppercase tracking-wide">Net Salary Payable</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(payslip.netSalary)}</p>
              <p className="text-sm opacity-90 mt-2">
                {payslip.netSalary > 0 
                  ? 'Amount transferred to your bank account' 
                  : 'Pending payment processing'
                }
              </p>
            </div>
            <CheckCircleIcon className="w-12 h-12 opacity-90" />
          </div>
        </div>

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
    </div>
  );
};

const EmployeePayslipViewer = () => {
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [payslipHistory, setPayslipHistory] = useState([]);
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');
  const pdfTemplateRef = useRef();

  const fetchEmployeePayslips = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Fetch employee info
      const employeeResponse = await axios.get('http://localhost:8080/api/employee/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setEmployeeInfo(employeeResponse.data);

      // Fetch payroll history
      const payrollResponse = await axios.get('http://localhost:8080/api/employee/payroll/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const payrollData = payrollResponse.data.map(payroll => ({
        ...payroll,
        status: payroll.netSalary > 0 ? 'Paid' : 'Pending',
        displayMonth: `${payroll.month} ${payroll.year}`
      }));

      setPayslipHistory(payrollData);
      
    } catch (err) {
      console.error('Error fetching payslip data:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load payslip data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeePayslips();
  }, []);

  // Frontend PDF Generation
 // Temporary PDF generation with sample da

const generatePDFWithCanvas = async (payslip) => {
  if (!payslip || !employeeInfo) {
    setError('No payslip or employee information available');
    return;
  }

  setIsDownloading(true);
  setError('');

  try {
    // Prepare data
    const data = {
      employeeName: employeeInfo?.empFullname || "John Doe",
      employeeId: employeeInfo?.empId ? `EMP${employeeInfo.empId.toString().padStart(3, '0')}` : "EMP001",
      department: employeeInfo?.empDepartment || "Engineering",
      position: employeeInfo?.empPosition || "Software Engineer",
      month: payslip.month || "OCTOBER 2024",
      basicSalary: payslip.basicSalary || 45000,
      allowances: payslip.allowances || 15000,
      deductions: (parseFloat(payslip.deductions) || 5000) + (parseFloat(payslip.taxAmount) || 3000),
      taxAmount: payslip.taxAmount || 3000,
      netSalary: payslip.netSalary || 52000,
      attendancePercentage: payslip.attendancePercentage || 95.5,
      ctc: employeeInfo?.empCtc || 800000
    };

    console.log('Generating PDF with data:', data);

    // Create a visible container for better rendering
    const tempContainer = document.createElement('div');
    tempContainer.style.width = '794px'; // A4 width in pixels at 96 DPI
    tempContainer.style.minHeight = '1123px'; // A4 height
    tempContainer.style.padding = '40px';
    tempContainer.style.backgroundColor = 'white';
    tempContainer.style.color = 'black';
    tempContainer.style.fontFamily = 'Arial, sans-serif';
    tempContainer.style.fontSize = '14px';
    tempContainer.style.boxSizing = 'border-box';
    
    // Create the PDF content with very simple HTML
    tempContainer.innerHTML = createSimplePDFContent(data);
    
    // Add to document body but make it visible for canvas capture
    tempContainer.style.position = 'fixed';
    tempContainer.style.top = '0';
    tempContainer.style.left = '0';
    tempContainer.style.zIndex = '9999';
    document.body.appendChild(tempContainer);

    // Give it a moment to render
    await new Promise(resolve => setTimeout(resolve, 500));

    // Capture with html2canvas
    const canvas = await html2canvas(tempContainer, {
      scale: 2, // Higher scale for better quality
      useCORS: true,
      logging: true,
      backgroundColor: '#ffffff',
      width: tempContainer.offsetWidth,
      height: tempContainer.offsetHeight,
      scrollX: 0,
      scrollY: 0,
      windowWidth: tempContainer.offsetWidth,
      windowHeight: tempContainer.offsetHeight
    });

    console.log('Canvas created:', canvas.width, 'x', canvas.height);

    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Calculate dimensions to fit A4
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Convert canvas dimensions to mm (1px = 0.264583 mm at 96 DPI)
    const imgWidth = canvas.width * 0.264583;
    const imgHeight = canvas.height * 0.264583;
    
    // Calculate ratio to fit page
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const finalWidth = imgWidth * ratio;
    const finalHeight = imgHeight * ratio;
    
    // Center on page
    const x = (pdfWidth - finalWidth) / 2;
    const y = (pdfHeight - finalHeight) / 2;

    console.log('Adding image to PDF:', { finalWidth, finalHeight, x, y });

    // Add image to PDF
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);

    // Save PDF
    pdf.save(`payslip-${data.employeeName}-${data.month.replace(' ', '-')}.pdf`);
    
    // Clean up
    document.body.removeChild(tempContainer);
    
    console.log('PDF generated successfully with canvas!');
    
  } catch (error) {
    console.error('Error generating PDF with canvas:', error);
    setError('Failed to generate PDF: ' + error.message);
    
    // Final fallback
    downloadTextFallback(payslip, employeeInfo);
  } finally {
    setIsDownloading(false);
  }
};

// Create very simple PDF content without complex CSS
const createSimplePDFContent = (data) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const currentDate = new Date().toLocaleDateString('en-IN');

  return `
    <div style="font-family: Arial, sans-serif; color: #000; line-height: 1.4;">
      <!-- Header -->
      <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px;">
        <h1 style="font-size: 24px; font-weight: bold; margin: 0 0 5px 0; color: #000;">COMAGO TECHNOLOGIES</h1>
        <h2 style="font-size: 18px; margin: 0 0 10px 0; color: #000;">MONTHLY PAYSLIP STATEMENT</h2>
        <p style="margin: 0; color: #000;">Payment Date: ${currentDate} | Period: ${data.month}</p>
      </div>

      <!-- Employee Information -->
      <div style="display: flex; margin-bottom: 30px;">
        <div style="flex: 1;">
          <h3 style="font-size: 16px; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 10px;">EMPLOYEE INFORMATION</h3>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${data.employeeName}</p>
          <p style="margin: 5px 0;"><strong>ID:</strong> ${data.employeeId}</p>
          <p style="margin: 5px 0;"><strong>Department:</strong> ${data.department}</p>
          <p style="margin: 5px 0;"><strong>Position:</strong> ${data.position}</p>
        </div>
        <div style="flex: 1;">
          <h3 style="font-size: 16px; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 10px;">PAYMENT DETAILS</h3>
          <p style="margin: 5px 0;"><strong>Pay Period:</strong> ${data.month}</p>
          <p style="margin: 5px 0;"><strong>Attendance:</strong> ${data.attendancePercentage}%</p>
          <p style="margin: 5px 0;"><strong>Annual CTC:</strong> ${formatCurrency(data.ctc)}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: green;">PAID</span></p>
        </div>
      </div>

      <!-- Salary Breakdown -->
      <h3 style="font-size: 16px; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 15px;">SALARY BREAKDOWN</h3>
      <div style="display: flex; margin-bottom: 20px;">
        <div style="flex: 1; padding-right: 20px;">
          <h4 style="color: green; font-weight: bold; margin-bottom: 10px;">EARNINGS</h4>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>Basic Salary:</span>
            <span>${formatCurrency(data.basicSalary)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>HRA:</span>
            <span>${formatCurrency(data.allowances * 0.4)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>Other Allowances:</span>
            <span>${formatCurrency(data.allowances * 0.6)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between; border-top: 1px solid #000; padding-top: 8px; font-weight: bold;">
            <span>TOTAL EARNINGS:</span>
            <span style="color: green;">${formatCurrency(data.basicSalary + data.allowances)}</span>
          </p>
        </div>
        <div style="flex: 1; padding-left: 20px;">
          <h4 style="color: red; font-weight: bold; margin-bottom: 10px;">DEDUCTIONS</h4>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>Professional Tax:</span>
            <span>${formatCurrency(200)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>Income Tax:</span>
            <span>${formatCurrency(data.taxAmount)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between;">
            <span>Other Deductions:</span>
            <span>${formatCurrency(data.deductions - data.taxAmount - 200)}</span>
          </p>
          <p style="margin: 8px 0; display: flex; justify-content: space-between; border-top: 1px solid #000; padding-top: 8px; font-weight: bold;">
            <span>TOTAL DEDUCTIONS:</span>
            <span style="color: red;">${formatCurrency(data.deductions)}</span>
          </p>
        </div>
      </div>

      <!-- Net Salary -->
      <div style="background: #f0f0f0; padding: 20px; text-align: center; border: 2px solid #000; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 14px;">NET SALARY PAYABLE</p>
        <p style="margin: 0; font-size: 28px; font-weight: bold;">${formatCurrency(data.netSalary)}</p>
        <p style="margin: 10px 0 0 0; font-size: 12px;">Amount transferred to your bank account</p>
      </div>

      <!-- Additional Info -->
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 16px; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 5px; margin-bottom: 10px;">ADDITIONAL INFORMATION</h3>
        <div style="display: flex;">
          <div style="flex: 1;">
            <p style="margin: 5px 0;"><strong>Working Days:</strong> 22</p>
            <p style="margin: 5px 0;"><strong>Present Days:</strong> 21</p>
          </div>
          <div style="flex: 1;">
            <p style="margin: 5px 0;"><strong>Leave Days:</strong> 1</p>
            <p style="margin: 5px 0;"><strong>LOP Days:</strong> 0</p>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="border-top: 2px solid #000; padding-top: 20px; font-size: 12px;">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <p style="margin: 2px 0; font-weight: bold;">Computer-generated document</p>
            <p style="margin: 2px 0;">No signature required</p>
          </div>
          <div style="text-align: right;">
            <p style="margin: 2px 0;">Generated: ${currentDate}</p>
            <p style="margin: 2px 0; font-weight: bold;">COMAGO HR SYSTEM</p>
          </div>
        </div>
      </div>
    </div>
  `;
};




// Fallback text download
const downloadTextFallback = (payslip, employeeInfo) => {
  const data = {
    employeeName: employeeInfo?.empFullname || "John Doe",
    month: payslip.month || "OCTOBER 2024",
    basicSalary: payslip.basicSalary || 45000,
    allowances: payslip.allowances || 15000,
    deductions: payslip.deductions || 5000,
    taxAmount: payslip.taxAmount || 3000,
    netSalary: payslip.netSalary || 52000
  };

  const textContent = `
COMAGO TECHNOLOGIES - PAYSLIP
==============================

Employee: ${data.employeeName}
Period: ${data.month}
Generated: ${new Date().toLocaleDateString()}

SALARY BREAKDOWN:
-----------------
Basic Salary: ₹${data.basicSalary?.toLocaleString()}
Allowances: ₹${data.allowances?.toLocaleString()}
Deductions: ₹${data.deductions?.toLocaleString()}
Tax: ₹${data.taxAmount?.toLocaleString()}

NET SALARY: ₹${data.netSalary?.toLocaleString()}

This is a computer-generated document.
No physical signature required.

COMAGO HR Management System
  `;

  const blob = new Blob([textContent], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `payslip-${data.employeeName}-${data.month.replace(' ', '-')}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

  // Fallback to backend download (if you want to keep both options)
  const downloadPayslipPDF = async (payslip) => {
  await generatePDFWithCanvas(payslip);
};

  const handleRowClick = (payslip) => {
    setSelectedPayslip(payslip);
  };

  const handleDownloadClick = (payslip, e) => {
    e.stopPropagation(); // Prevent row selection when downloading
    downloadPayslipPDF(payslip);
  };

  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="bg-white p-6 rounded-2xl shadow-xl mb-8 border border-gray-200">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                <FileTextIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">My Payslips</h1>
                <p className="text-gray-600 mt-1">
                  {employeeInfo ? `Welcome, ${employeeInfo.empFullname}` : 'Loading your payslip information...'}
                </p>
                {employeeInfo && (
                  <p className="text-sm text-gray-500 mt-1">
                    {employeeInfo.empDepartment} • {employeeInfo.empPosition || 'Employee'} • ID: EMP{employeeInfo.empId?.toString().padStart(3, '0')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={fetchEmployeePayslips}
                className="flex items-center space-x-2 bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 font-semibold py-3 px-4 rounded-xl"
              >
                <RefreshIcon className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <div className="flex justify-between items-center">
              <p>{error}</p>
              <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">×</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Payslip History</h2>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {payslipHistory.length} payslips
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider rounded-l-xl">Period</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider">Net Salary</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-indigo-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-indigo-700 uppercase tracking-wider rounded-r-xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {payslipHistory.map((item) => (
                    <tr 
                      key={item.payrollId} 
                      className={`hover:bg-gray-50 transition-colors duration-200 cursor-pointer ${
                        selectedPayslip?.payrollId === item.payrollId ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => handleRowClick(item)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <CalendarIcon className="w-4 h-4 text-indigo-500" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {item.month} {item.year}
                            </div>
                            <div className="text-xs text-gray-500">
                              Attendance: {(item.attendancePercentage || 0).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(item.netSalary)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          item.status === 'Paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(item);
                          }}
                          className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-white bg-indigo-500 hover:bg-indigo-600 transition-all duration-200"
                          aria-label="View Payslip"
                        >
                          <SearchIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDownloadClick(item, e)}
                          disabled={isDownloading}
                          className="inline-flex items-center p-2 border border-transparent rounded-full shadow-sm text-indigo-500 bg-indigo-100 hover:bg-indigo-200 disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-200"
                          aria-label="Download PDF"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {payslipHistory.length === 0 && !isLoading && (
                <div className="text-center py-12 text-gray-500">
                  <FileTextIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No payslips found</p>
                  <button 
                    onClick={fetchEmployeePayslips}
                    className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Try refreshing
                  </button>
                </div>
              )}

              {isLoading && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading payslips...</p>
                </div>
              )}
            </div>
          </div>

          <div className="xl:col-span-1">
            <PayslipPreviewCard 
              payslip={selectedPayslip} 
              isLoading={isLoading}
              onDownload={downloadPayslipPDF}
              employeeInfo={employeeInfo}
              isDownloading={isDownloading}
            />
            
            {/* Hidden PDF Template for better quality PDF generation */}
            <div className="hidden">
              {selectedPayslip && employeeInfo && (
                <PDFTemplate 
                  ref={pdfTemplateRef}
                  payslip={selectedPayslip}
                  employeeInfo={employeeInfo}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePayslipViewer;
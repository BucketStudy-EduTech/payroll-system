// src/components/PayrollGenerationModal.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PayrollGenerationModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    empId: '',
    month: '',
    year: new Date().getFullYear()
  });
  
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const [salaryPreview, setSalaryPreview] = useState(null);

  const months = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];

  // Fetch employees for dropdown
  useEffect(() => {
    if (isOpen) {
      fetchEmployees();
    }
  }, [isOpen]);

  // Calculate salary preview when employee, month, or year changes
  useEffect(() => {
    if (formData.empId && formData.month && formData.year) {
      calculateSalaryPreview();
    } else {
      setSalaryPreview(null);
    }
  }, [formData.empId, formData.month, formData.year]);

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/admin/employees', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setEmployees(response.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError('Failed to load employees');
    }
  };

  const calculateSalaryPreview = async () => {
    if (!formData.empId || !formData.month || !formData.year) return;

    setCalculating(true);
    try {
      const token = localStorage.getItem('token');
      const employee = employees.find(emp => emp.empId === parseInt(formData.empId));
      
      if (employee) {
        setSelectedEmployee(employee);
        
        // Get attendance summary from the new endpoint
        try {
          const attendanceResponse = await axios.get(
            `http://localhost:8080/api/attendance/summary/${employee.empId}/${formData.month}/${formData.year}`,
            { headers: { 'Authorization': `Bearer ${token}` } }
          );
          
          const attendanceSummary = attendanceResponse.data;
          
          // Salary calculation based on attendance percentage
          const annualCtc = parseFloat(employee.empCtc) || 0;
          const grossMonthly = annualCtc / 12;
          
          // Adjust for attendance percentage
          const attendanceFactor = attendanceSummary.attendancePercentage / 100;
          const payableGross = grossMonthly * attendanceFactor;
          
          // Calculate components (50% basic, 25% HRA, 25% other allowances)
          const basic = payableGross * 0.50;
          const hra = payableGross * 0.25;
          const otherAllowances = payableGross * 0.25;
          const totalAllowances = hra + otherAllowances;
          
          // Deductions and tax
          const standardDeductions = 2000.00;
          const taxableIncome = Math.max(0, basic + totalAllowances - standardDeductions);
          const tax = taxableIncome * 0.10;
          const totalDeductions = tax + standardDeductions;
          const netSalary = Math.max(0, payableGross - totalDeductions);

          setSalaryPreview({
            basicSalary: basic,
            allowances: totalAllowances,
            deductions: totalDeductions,
            taxAmount: tax,
            netSalary: netSalary,
            attendancePercentage: attendanceSummary.attendancePercentage,
            grossMonthly: grossMonthly,
            payableGross: payableGross,
            attendanceSummary: attendanceSummary
          });
          
        } catch (attendanceError) {
          console.error('Error fetching attendance data:', attendanceError);
          // Fallback to default calculation if attendance endpoint is not available
          calculateDefaultPreview(employee);
        }
      }
    } catch (err) {
      console.error('Error calculating salary preview:', err);
      setError('Failed to calculate salary preview');
    } finally {
      setCalculating(false);
    }
  };

  const calculateDefaultPreview = (employee) => {
    const annualCtc = parseFloat(employee.empCtc) || 0;
    const grossMonthly = annualCtc / 12;
    const attendancePercentage = 100; // Assume 100% if no attendance data
    
    const attendanceFactor = attendancePercentage / 100;
    const payableGross = grossMonthly * attendanceFactor;
    
    const basic = payableGross * 0.50;
    const hra = payableGross * 0.25;
    const otherAllowances = payableGross * 0.25;
    const totalAllowances = hra + otherAllowances;
    
    const standardDeductions = 2000.00;
    const taxableIncome = Math.max(0, basic + totalAllowances - standardDeductions);
    const tax = taxableIncome * 0.10;
    const totalDeductions = tax + standardDeductions;
    const netSalary = Math.max(0, payableGross - totalDeductions);

    setSalaryPreview({
      basicSalary: basic,
      allowances: totalAllowances,
      deductions: totalDeductions,
      taxAmount: tax,
      netSalary: netSalary,
      attendancePercentage: attendancePercentage,
      grossMonthly: grossMonthly,
      payableGross: payableGross,
      attendanceSummary: {
        totalWorkingDays: 22,
        presentDays: 22,
        halfDays: 0,
        leaveDays: 0,
        absentDays: 0,
        attendancePercentage: 100,
        attendanceRemarks: "Using default calculation (no attendance data)"
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:8080/api/admin/payroll/generate',
        {
          empId: parseInt(formData.empId),
          month: formData.month,
          year: parseInt(formData.year)
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      onSuccess(response.data);
      onClose();
      
      // Reset form
      setFormData({
        empId: '',
        month: '',
        year: new Date().getFullYear()
      });
      setSelectedEmployee(null);
      setSalaryPreview(null);
      
    } catch (err) {
      console.error('Error generating payroll:', err);
      setError(err.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 80) return 'text-blue-600 bg-blue-50';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50';
    if (percentage >= 60) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full transform transition-all max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800">Generate Payroll</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Form Inputs */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800">Employee Details</h3>
                
                {/* Employee Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Employee *
                  </label>
                  <select
                    name="empId"
                    value={formData.empId}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                  >
                    <option value="">Select Employee</option>
                    {employees.map(employee => (
                      <option key={employee.empId} value={employee.empId}>
                        {employee.empFullname} - {employee.empDepartment} (₹{employee.empCtc?.toLocaleString('en-IN')}/year)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Employee Details Card */}
                {selectedEmployee && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h4 className="font-medium text-gray-800 mb-3">Employee Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-medium">{selectedEmployee.empFullname}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Department:</span>
                        <span className="font-medium">{selectedEmployee.empDepartment}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Position:</span>
                        <span className="font-medium">{selectedEmployee.empPosition || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Annual CTC:</span>
                        <span className="font-medium text-green-600">
                          {formatCurrency(selectedEmployee.empCtc || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Period Selection */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Payroll Period</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Month *
                    </label>
                    <select
                      name="month"
                      value={formData.month}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                    >
                      <option value="">Select Month</option>
                      {months.map(month => (
                        <option key={month} value={month}>{month}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Year *
                    </label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      required
                      min="2020"
                      max="2030"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                    />
                  </div>
                </div>
              </div>

              {/* Middle Column - Attendance Summary */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800">Attendance Summary</h3>
                
                {calculating ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-gray-600">Loading attendance data...</p>
                    </div>
                  </div>
                ) : salaryPreview?.attendanceSummary ? (
                  <div className="space-y-4">
                    {/* Attendance Overview Card */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                      <div className="text-center mb-4">
                        <p className="text-sm text-gray-600">Overall Attendance</p>
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold mt-1 ${getAttendanceColor(salaryPreview.attendancePercentage)}`}>
                          {salaryPreview.attendancePercentage.toFixed(1)}%
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {salaryPreview.attendanceSummary.attendanceRemarks}
                        </p>
                      </div>

                      {/* Attendance Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                        <div 
                          className={`h-3 rounded-full ${
                            salaryPreview.attendancePercentage >= 90 ? 'bg-green-500' :
                            salaryPreview.attendancePercentage >= 80 ? 'bg-blue-500' :
                            salaryPreview.attendancePercentage >= 70 ? 'bg-yellow-500' :
                            salaryPreview.attendancePercentage >= 60 ? 'bg-orange-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(salaryPreview.attendancePercentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Attendance Details Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white rounded-lg p-3 border border-gray-200 text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {salaryPreview.attendanceSummary.presentDays}
                        </div>
                        <div className="text-xs text-gray-600">Present Days</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-gray-200 text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                          {salaryPreview.attendanceSummary.halfDays}
                        </div>
                        <div className="text-xs text-gray-600">Half Days</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-gray-200 text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {salaryPreview.attendanceSummary.leaveDays}
                        </div>
                        <div className="text-xs text-gray-600">Leave Days</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-gray-200 text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {salaryPreview.attendanceSummary.absentDays}
                        </div>
                        <div className="text-xs text-gray-600">Absent Days</div>
                      </div>
                    </div>

                    {/* Working Days Summary */}
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Total Working Days:</span>
                        <span className="font-semibold">{salaryPreview.attendanceSummary.totalWorkingDays}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm mt-1">
                        <span className="text-gray-600">Effective Attendance:</span>
                        <span className="font-semibold">
                          {salaryPreview.attendanceSummary.presentDays + (salaryPreview.attendanceSummary.halfDays * 0.5)} days
                        </span>
                      </div>
                    </div>

                    {/* Salary Impact Note */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <div className="flex items-start">
                        <svg className="w-4 h-4 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-xs text-yellow-700">
                          Salary is adjusted based on {salaryPreview.attendancePercentage.toFixed(1)}% attendance rate
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-8 text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600 text-sm">
                      Select an employee and period to view attendance summary
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column - Salary Preview */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800">Salary Breakdown</h3>
                
                {calculating ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-gray-600">Calculating salary...</p>
                    </div>
                  </div>
                ) : salaryPreview ? (
                  <div className="space-y-4">
                    {/* Net Salary Card */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                      <div className="text-center">
                        <p className="text-sm text-gray-600">Net Salary Payable</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {formatCurrency(salaryPreview.netSalary)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          for {formData.month} {formData.year}
                        </p>
                      </div>
                    </div>

                    {/* Salary Components */}
                    <div className="space-y-3">
                      {/* Base Salary */}
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Monthly Gross:</span>
                        <span className="font-medium">{formatCurrency(salaryPreview.grossMonthly)}</span>
                      </div>
                      
                      {/* Attendance Impact */}
                      <div className="flex justify-between items-center bg-blue-50 p-2 rounded">
                        <span className="text-sm text-blue-600">Attendance Impact:</span>
                        <div className="text-right">
                          <span className="text-sm font-medium">
                            {salaryPreview.attendancePercentage.toFixed(1)}% = 
                          </span>
                          <span className="text-sm text-green-600 ml-1">
                            {formatCurrency(salaryPreview.payableGross)}
                          </span>
                          <div className="text-xs text-gray-500">
                            from {formatCurrency(salaryPreview.grossMonthly)}
                          </div>
                        </div>
                      </div>

                      {/* Breakdown */}
                      <div className="space-y-2 bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-blue-600">Basic Salary (50%):</span>
                          <span className="font-medium text-blue-600">{formatCurrency(salaryPreview.basicSalary)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-green-600">Allowances (50%):</span>
                          <span className="font-medium text-green-600">{formatCurrency(salaryPreview.allowances)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-red-600">Deductions:</span>
                          <span className="font-medium text-red-600">-{formatCurrency(salaryPreview.deductions)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-orange-600">Tax (10%):</span>
                          <span className="font-medium text-orange-600">-{formatCurrency(salaryPreview.taxAmount)}</span>
                        </div>
                      </div>

                      {/* Final Net Salary */}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-semibold">
                        <span className="text-gray-800">Net Salary:</span>
                        <span className="text-lg text-green-600">{formatCurrency(salaryPreview.netSalary)}</span>
                      </div>
                    </div>

                    {/* Calculation Note */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-start">
                        <svg className="w-4 h-4 text-blue-600 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-xs text-blue-700">
                          Salary calculation: (Annual CTC ÷ 12) × Attendance Percentage - Deductions
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-8 text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600 text-sm">
                      Select an employee and period to see salary breakdown
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !formData.empId || !formData.month || !formData.year}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg transition-colors duration-200 font-medium flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Generating Payroll...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Generate Payroll
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PayrollGenerationModal;
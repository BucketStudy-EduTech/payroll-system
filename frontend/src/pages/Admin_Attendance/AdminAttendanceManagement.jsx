/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// Icons
const UserIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>;
const CalendarIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>;
const ClockIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
const CheckIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>;
const XIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>;
const ChartIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>;

const AdminAttendanceManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState([]);
  const [isManualEntryModalOpen, setIsManualEntryModalOpen] = useState(false);
  const [isMonthlyViewModalOpen, setIsMonthlyViewModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkInLoading, setCheckInLoading] = useState(null);
  const [checkOutLoading, setCheckOutLoading] = useState(null);
  const [error, setError] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Manual entry form state
  const [manualEntry, setManualEntry] = useState({
    empId: '',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '09:00',
    checkOutTime: '18:00',
    status: 'PRESENT',
    remarks: ''
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Fetch employees and today's attendance
  useEffect(() => {
    fetchEmployees();
    fetchTodaysAttendance();
  }, []);

  // Fetch monthly attendance when month/year changes
  useEffect(() => {
    if (selectedEmployee) {
      fetchMonthlyAttendance(selectedEmployee.empId, selectedMonth, selectedYear);
    }
  }, [selectedEmployee, selectedMonth, selectedYear]);

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/admin/employees', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setEmployees(response.data || []);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError('Failed to load employees');
    }
  };

  const fetchTodaysAttendance = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/attendance/admin', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setAttendanceRecords(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching attendance:', err);
      setAttendanceRecords([]);
      if (err.response?.status !== 404) {
        setError('Failed to load attendance records');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMonthlyAttendance = async (empId, month, year) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8080/api/attendance/admin/employee/${empId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Filter records for selected month and year
      const monthlyRecords = Array.isArray(response.data) ? response.data.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getMonth() + 1 === month && recordDate.getFullYear() === year;
      }) : [];
      
      setMonthlyAttendance(monthlyRecords);
    } catch (err) {
      console.error('Error fetching monthly attendance:', err);
      setMonthlyAttendance([]);
    }
  };

const handleCheckIn = async (empId) => {
  try {
    setCheckInLoading(empId);
    const token = localStorage.getItem('token');
    
    if (!token) {
      setError('No authentication token found. Please login again.');
      return;
    }

    console.log('Sending check-in request for employee:', empId);

    const requestData = { 
      empId: empId 
    };

    const response = await axios.post(
      'http://localhost:8080/api/attendance/check-in', 
      requestData, 
      { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    
    console.log('Check-in successful:', response.data);
    await fetchTodaysAttendance();
  } catch (err) {
    console.error('Check-in error details:', {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data,
      config: err.config
    });
    
    let errorMessage = 'Failed to check in employee';
    
    // Handle specific error cases
    if (err.response?.status === 400) {
      if (err.response.data?.includes?.('already checked in') || 
          err.response.data?.message?.includes?.('already checked in')) {
        errorMessage = 'Employee already checked in today';
        // Refresh attendance data to get current status
        await fetchTodaysAttendance();
      } else {
        errorMessage = err.response.data?.message || err.response.data || 'Bad request';
      }
    } else if (err.response?.data) {
      // Try to extract error message from response
      if (typeof err.response.data === 'string') {
        errorMessage = err.response.data;
      } else if (err.response.data.message) {
        errorMessage = err.response.data.message;
      } else if (err.response.data.error) {
        errorMessage = err.response.data.error;
      }
    } else if (err.code === 'NETWORK_ERROR') {
      errorMessage = 'Network error. Please check your connection.';
    }
    
    setError(errorMessage);
  } finally {
    setCheckInLoading(null);
  }
};

  const handleCheckOut = async (empId) => {
    try {
      setCheckOutLoading(empId);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('No authentication token found. Please login again.');
        return;
      }

      const requestData = { 
        empId: empId 
      };

      const response = await axios.post(
        'http://localhost:8080/api/attendance/check-out', 
        requestData, 
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );
      
      console.log('Check-out successful:', response.data);
      await fetchTodaysAttendance();
    } catch (err) {
      console.error('Check-out error details:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data
      });
      
      let errorMessage = 'Failed to check out employee';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.error) {
          errorMessage = err.response.data.error;
        }
      }
      
      setError(errorMessage);
    } finally {
      setCheckOutLoading(null);
    }
  };

  const handleManualEntry = async () => {
  try {
    setLoading(true);
    const token = localStorage.getItem('token');
    
    // Properly handle null values for LEAVE and ABSENT status
    const entryData = {
      ...manualEntry,
      empId: parseInt(manualEntry.empId),
      date: manualEntry.date,
      status: manualEntry.status,
      remarks: manualEntry.remarks || '',
      // Only include checkInTime/checkOutTime for statuses that need them
      ...(manualEntry.status !== 'ABSENT' && manualEntry.status !== 'LEAVE' && {
        checkInTime: manualEntry.checkInTime,
        checkOutTime: manualEntry.checkOutTime
      })
    };

    // For ABSENT and LEAVE, explicitly set to null
    if (manualEntry.status === 'ABSENT' || manualEntry.status === 'LEAVE') {
      entryData.checkInTime = null;
      entryData.checkOutTime = null;
    }

    console.log('Sending manual entry data:', entryData);

    await axios.post('http://localhost:8080/api/attendance/admin/manual-entry', 
      entryData, 
      { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    
    setIsManualEntryModalOpen(false);
    setManualEntry({
      empId: '',
      date: new Date().toISOString().split('T')[0],
      checkInTime: '09:00',
      checkOutTime: '18:00',
      status: 'PRESENT',
      remarks: ''
    });
    await fetchTodaysAttendance();
    
  } catch (err) {
    console.error('Manual entry error:', err);
    console.error('Error details:', err.response?.data);
    setError(err.response?.data?.message || 'Failed to add manual attendance entry');
  } finally {
    setLoading(false);
  }
};

  const handleViewMonthlyAttendance = (employee) => {
    setSelectedEmployee(employee);
    setIsMonthlyViewModalOpen(true);
  };

  const calculateMonthlyStats = (records) => {
    const totalDays = new Date(selectedYear, selectedMonth, 0).getDate();
    const presentDays = records.filter(r => r.status === 'PRESENT' || r.status === 'ON_TIME').length;
    const absentDays = records.filter(r => r.status === 'ABSENT').length;
    const halfDays = records.filter(r => r.status === 'HALF_DAY').length;
    const leaveDays = records.filter(r => r.status === 'LEAVE').length;
    const attendancePercentage = totalDays > 0 ? ((presentDays + (halfDays * 0.5)) / totalDays) * 100 : 0;

    return {
      totalDays,
      presentDays,
      absentDays,
      halfDays,
      leaveDays,
      attendancePercentage: Math.round(attendancePercentage * 100) / 100
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      case 'HALF_DAY': return 'bg-yellow-100 text-yellow-800';
      case 'LEAVE': return 'bg-blue-100 text-blue-800';
      case 'ON_TIME': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEmployeeAttendance = (empId) => {
    if (!Array.isArray(attendanceRecords)) return null;
    return attendanceRecords.find(record => record.employee?.empId === empId);
  };

  // Safe array access for statistics
  const presentCount = Array.isArray(attendanceRecords) 
    ? attendanceRecords.filter(r => r.status === 'PRESENT' || r.status === 'ON_TIME').length 
    : 0;
  
  const absentCount = Array.isArray(employees) && Array.isArray(attendanceRecords)
    ? employees.length - attendanceRecords.length
    : 0;
  
  const halfDayCount = Array.isArray(attendanceRecords)
    ? attendanceRecords.filter(r => r.status === 'HALF_DAY').length
    : 0;

  // Format time for display
  const formatTime = (dateTimeString) => {
    if (!dateTimeString) return '--:--';
    try {
      const date = new Date(dateTimeString);
      return date.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    } catch (error) {
      return '--:--';
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '--';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return '--';
    }
  };

  // Calculate working hours safely
  const calculateWorkingHours = (attendance) => {
    if (!attendance?.checkInTime || !attendance?.checkOutTime) {
      if (attendance?.status === 'HALF_DAY') return '4h 0m';
      if (attendance?.status === 'ABSENT' || attendance?.status === 'LEAVE') return '0h 0m';
      return '--';
    }

    try {
      const checkIn = new Date(attendance.checkInTime);
      const checkOut = new Date(attendance.checkOutTime);
      const diffMs = checkOut - checkIn;
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${minutes}m`;
    } catch (error) {
      return '--';
    }
  };

  const monthlyStats = calculateMonthlyStats(monthlyAttendance);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Attendance Management</h1>
              <p className="text-gray-600 mt-2">Manage employee attendance and track working hours</p>
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsManualEntryModalOpen(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2"
              >
                <UserIcon className="w-5 h-5" />
                <span>Manual Entry</span>
              </motion.button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Today's Attendance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Employees</p>
                <p className="text-2xl font-bold text-gray-800">{employees.length || 0}</p>
              </div>
              <UserIcon className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Present Today</p>
                <p className="text-2xl font-bold text-green-600">
                  {presentCount}
                </p>
              </div>
              <CheckIcon className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Absent Today</p>
                <p className="text-2xl font-bold text-red-600">
                  {absentCount}
                </p>
              </div>
              <XIcon className="w-8 h-8 text-red-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Half Days</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {halfDayCount}
                </p>
              </div>
              <ClockIcon className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>

        {/* Employee Attendance Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Today's Attendance - {new Date().toLocaleDateString()}
              {loading && <span className="ml-2 text-sm text-gray-500">Loading...</span>}
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Working Hours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Array.isArray(employees) && employees.map((employee) => {
                  const attendance = getEmployeeAttendance(employee.empId);
                  const isCheckingIn = checkInLoading === employee.empId;
                  const isCheckingOut = checkOutLoading === employee.empId;
                  
                  return (
                    <tr key={employee.empId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <UserIcon className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.empFullname || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {employee.empId || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.empDepartment || employee.department?.deptName || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(attendance?.checkInTime)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(attendance?.checkOutTime)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateWorkingHours(attendance)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(attendance?.status || 'ABSENT')}`}>
                          {attendance?.status || 'ABSENT'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <div className="flex flex-col space-y-2">
                          <div className="flex space-x-2">
                            {!attendance ? (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleCheckIn(employee.empId)}
                                disabled={isCheckingIn || isCheckingOut}
                                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50 flex-1 flex items-center justify-center"
                              >
                                {isCheckingIn ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>
                                    Checking In...
                                  </>
                                ) : (
                                  'Check In'
                                )}
                              </motion.button>
                            ) : !attendance.checkOutTime ? (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleCheckOut(employee.empId)}
                                disabled={isCheckingIn || isCheckingOut}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex-1 flex items-center justify-center"
                              >
                                {isCheckingOut ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>
                                    Checking Out...
                                  </>
                                ) : (
                                  'Check Out'
                                )}
                              </motion.button>
                            ) : (
                              <span className="text-green-600 font-semibold text-center flex-1">Completed</span>
                            )}
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleViewMonthlyAttendance(employee)}
                            className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 flex items-center justify-center space-x-1"
                          >
                            <ChartIcon className="w-4 h-4" />
                            <span>Monthly View</span>
                          </motion.button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {(!Array.isArray(employees) || employees.length === 0) && (
              <div className="text-center py-12">
                <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by adding some employees.</p>
              </div>
            )}
          </div>
        </div>

        {/* Manual Entry Modal */}
        <AnimatePresence>
          {isManualEntryModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-4">Manual Attendance Entry</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Employee
                      </label>
                      <select
                        value={manualEntry.empId}
                        onChange={(e) => setManualEntry({...manualEntry, empId: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        required
                      >
                        <option value="">Select Employee</option>
                        {Array.isArray(employees) && employees.map(emp => (
                          <option key={emp.empId} value={emp.empId}>
                            {emp.empFullname} - {emp.empDepartment || emp.department?.deptName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={manualEntry.date}
                        onChange={(e) => setManualEntry({...manualEntry, date: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        value={manualEntry.status}
                        onChange={(e) => setManualEntry({...manualEntry, status: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        required
                      >
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                        <option value="HALF_DAY">Half Day</option>
                        <option value="LEAVE">Leave</option>
                        <option value="ON_TIME">On Time</option>
                      </select>
                    </div>

                    {manualEntry.status !== 'ABSENT' && manualEntry.status !== 'LEAVE' && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Check In
                            </label>
                            <input
                              type="time"
                              value={manualEntry.checkInTime}
                              onChange={(e) => setManualEntry({...manualEntry, checkInTime: e.target.value})}
                              className="w-full p-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Check Out
                            </label>
                            <input
                              type="time"
                              value={manualEntry.checkOutTime}
                              onChange={(e) => setManualEntry({...manualEntry, checkOutTime: e.target.value})}
                              className="w-full p-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Remarks
                      </label>
                      <textarea
                        value={manualEntry.remarks}
                        onChange={(e) => setManualEntry({...manualEntry, remarks: e.target.value})}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        rows="3"
                        placeholder="Additional remarks..."
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleManualEntry}
                      disabled={loading || !manualEntry.empId}
                      className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {loading ? 'Adding...' : 'Add Entry'}
                    </button>
                    <button
                      onClick={() => setIsManualEntryModalOpen(false)}
                      className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Monthly Attendance View Modal */}
        <AnimatePresence>
          {isMonthlyViewModalOpen && selectedEmployee && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xl font-bold">Monthly Attendance - {selectedEmployee.empFullname}</h3>
                      <p className="text-gray-600">Department: {selectedEmployee.empDepartment || selectedEmployee.department?.deptName}</p>
                    </div>
                    <button
                      onClick={() => setIsMonthlyViewModalOpen(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <XIcon className="w-6 h-6" />
                    </button>
                  </div>

                  {/* Month/Year Selector */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        {months.map((month, index) => (
                          <option key={month} value={index + 1}>{month}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="number"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                        min="2020"
                        max="2030"
                      />
                    </div>
                  </div>

                  {/* Monthly Statistics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-blue-600">Total Days</p>
                      <p className="text-2xl font-bold text-blue-800">{monthlyStats.totalDays}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-green-600">Present Days</p>
                      <p className="text-2xl font-bold text-green-800">{monthlyStats.presentDays}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-sm text-red-600">Absent Days</p>
                      <p className="text-2xl font-bold text-red-800">{monthlyStats.absentDays}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-purple-600">Attendance %</p>
                      <p className="text-2xl font-bold text-purple-800">{monthlyStats.attendancePercentage}%</p>
                    </div>
                  </div>

                  {/* Monthly Attendance Table */}
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {Array.isArray(monthlyAttendance) && monthlyAttendance.map((record) => (
                          <tr key={record.attendanceId} className="hover:bg-gray-50">
                            <td className="px-4 py-2 text-sm">{formatDate(record.date)}</td>
                            <td className="px-4 py-2 text-sm">{formatTime(record.checkInTime)}</td>
                            <td className="px-4 py-2 text-sm">{formatTime(record.checkOutTime)}</td>
                            <td className="px-4 py-2 text-sm">{calculateWorkingHours(record)}</td>
                            <td className="px-4 py-2">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                {record.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {(!Array.isArray(monthlyAttendance) || monthlyAttendance.length === 0) && (
                      <div className="text-center py-8">
                        <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">No attendance records found for this period.</p>
                      </div>
                    )}
                  </div>

                  {/* Payroll Integration Info */}
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">Payroll Information</h4>
                    <p className="text-sm text-yellow-700">
                      This employee has <strong>{monthlyStats.attendancePercentage}%</strong> attendance for {months[selectedMonth - 1]} {selectedYear}.
                      This percentage will be used for payroll calculation when generating salary.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminAttendanceManagement;
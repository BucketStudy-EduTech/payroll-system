import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Toast from '../../components/Toast/Toast';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success'); // ✅ ADD THIS LINE

  const { user } = useAuth();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const showToastMessage = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/admin/employees', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch employees');
      }

      const data = await response.json();
      setEmployees(data);
    } catch (err) {
      setError('Failed to load employees: ' + err.message);
      showToastMessage('Failed to load employees', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (employeeId) => {
  if (!window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
    return;
  }

  try {
    const token = localStorage.getItem('token');
    console.log('🗑️ Deleting employee ID:', employeeId);
    console.log('🔑 Using token:', token ? 'Token exists' : 'No token found');

    const response = await fetch(`http://localhost:8080/api/admin/employees/${employeeId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Delete Response Status:', response.status);
    
    if (response.status === 204) {
      // Success - No Content (204)
      setEmployees(employees.filter(emp => emp.empId !== employeeId));
      showToastMessage('Employee deleted successfully', 'success');
    } else if (response.status === 404) {
      showToastMessage('Employee not found', 'error');
    } else if (response.status === 403) {
      showToastMessage('Access denied: Admin privileges required', 'error');
    } else if (response.status === 401) {
      showToastMessage('Authentication failed. Please login again.', 'error');
    } else {
      const errorText = await response.text();
      console.error('❌ Delete error response:', errorText);
      throw new Error(errorText || `Failed to delete employee. Status: ${response.status}`);
    }
  } catch (err) {
    console.error('❌ Delete error:', err);
    showToastMessage(`Failed to delete employee: ${err.message}`, 'error');
  }
};

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
        <div className="flex items-center">
          <span className="text-red-500 text-lg mr-2">⚠</span>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {showToast && (
        <Toast message={toastMessage} type={toastType} />
      )}
      
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage all employees in your organization</h1>
        {/* <p className="text-gray-600">Manage all employees in your organization</p> */}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CTC
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date of Joining
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee.empId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="text-indigo-600 font-semibold text-sm">
                          {employee.empFullname?.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {employee.empFullname}
                        </div>
                        <div className="text-sm text-gray-500">
                          {employee.empEmail}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {employee.department?.deptName || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{employee.empCtc ? employee.empCtc.toLocaleString('en-IN') : '0'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {employee.empDOJ ? new Date(employee.empDOJ).toLocaleDateString('en-IN') : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {/* Add edit functionality */}}
                        className="text-indigo-600 hover:text-indigo-900 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(employee.empId)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {employees.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
            <p className="text-gray-500">Get started by adding your first employee.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeList;
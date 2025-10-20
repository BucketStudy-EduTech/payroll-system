// src/App.js

import React, { useState, useEffect } from 'react';
import './payroll_list.css'; 
import PayrollDetails from './PayrollDetails'; // Import the second component

// Sample data
const initialPayrollData = [
  { id: 1, employeeName: 'Aarav Sharma', department: 'IT', month: 'January', grossSalary: 70000, netSalary: 58000, status: 'Credited' },
  { id: 2, employeeName: 'Priya Patel', department: 'HR', month: 'January', grossSalary: 60000, netSalary: 50000, status: 'Credited' },
  { id: 3, employeeName: 'Rohan Verma', department: 'Finance', month: 'February', grossSalary: 65000, netSalary: 54000, status: 'Pending' },
  { id: 4, employeeName: 'Sneha Reddy', department: 'IT', month: 'February', grossSalary: 72000, netSalary: 60000, status: 'Credited' },
  { id: 5, employeeName: 'Vikram Singh', department: 'HR', month: 'March', grossSalary: 62000, netSalary: 51000, status: 'Credited' },
];

function App() {
  const [payrollData, setPayrollData] = useState(initialPayrollData);
  const [filteredData, setFilteredData] = useState(initialPayrollData);

  // Filters State
  const [selectedMonth, setSelectedMonth] = useState('All Months');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [selectedEmployee, setSelectedEmployee] = useState('All Employees');
  
  // --- NEW STATE FOR ANIMATION ---
  // This state will hold the ID of the row we are about to delete
  const [deletingId, setDeletingId] = useState(null); 
  
  const departments = ['All Departments', 'IT', 'HR', 'Finance'];
  const employees = ['All Employees', ...new Set(initialPayrollData.map(item => item.employeeName))];
  const months = ['All Months', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  useEffect(() => {
    let data = payrollData; 

    if (selectedMonth !== 'All Months') {
      data = data.filter(item => item.month === selectedMonth);
    }
    if (selectedDepartment !== 'All Departments') {
      data = data.filter(item => item.department === selectedDepartment);
    }
    if (selectedEmployee !== 'All Employees') {
      data = data.filter(item => item.employeeName === selectedEmployee);
    }

    setFilteredData(data); 
  }, [selectedMonth, selectedDepartment, selectedEmployee, payrollData]); 
  
  const handleViewDetails = (id) => {
    const itemToView = payrollData.find(item => item.id === id);
    alert(`Viewing Details for Employee: ${itemToView.employeeName}\nDepartment: ${itemToView.department}\nNet Salary: ₹${itemToView.netSalary}`);
  };

  // --- MODIFIED DELETE FUNCTION ---
  const handleDeleteRow = (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      
      // 1. Set the deleting ID. This will trigger the CSS animation.
      setDeletingId(id);

      // 2. Wait for the animation to finish (500ms)
      setTimeout(() => {
        // 3. After the animation, update the state to remove the item
        setPayrollData(prevData => prevData.filter(item => item.id !== id));
        
        // 4. Reset the deleting ID
        setDeletingId(null);
      }, 500); // This duration MUST match the CSS animation-duration
    }
  };

  const getStatusIndicator = (status) => {
    let statusClassName = '';
    switch (status) {
      case 'Credited': statusClassName = 'status-credited'; break;
      case 'Pending': statusClassName = 'status-pending'; break;
      case 'Failed': statusClassName = 'status-failed'; break;
      default: break;
    }
    return (
        <span className="status-cell">
            <span className={`status-dot ${statusClassName}`}></span>
            {status}
        </span>
    );
  };

  return (
    <div className="main-container">
      <div className="content-wrapper">
        <header className="page-header">
          <h1 className="page-title">Payroll List</h1>
          <button className="btn btn-primary">
            + Generate New Payroll
          </button>
        </header>

        {/* --- ADDED 'animate-fade-in' CLASS --- */}
        <div className="card filter-card animate-fade-in">
          <div className="filter-grid">
            {/* ... all your filter items ... */}
            <div className="filter-item">
              <label htmlFor="filter-month">Filter by Month</label>
              <select 
                id="filter-month" 
                className="filter-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map(month => <option key={month} value={month}>{month}</option>)}
              </select>
            </div>
            <div className="filter-item">
              <label htmlFor="filter-employee">Filter by Employee</label>
              <select 
                id="filter-employee" 
                className="filter-select"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
              >
                {employees.map(emp => <option key={emp} value={emp}>{emp}</option>)}
              </select>
            </div>
            <div className="filter-item">
              <label htmlFor="filter-department">Filter by Departments</label>
              <select 
                id="filter-department" 
                className="filter-select"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                {departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
              </select>
            </div>
            <div className="filter-actions">
               <button className="btn btn-success">Download (PDF)</button>
               <button className="btn btn-secondary">Download Payslip</button>
            </div>
          </div>
        </div>
        
        {/* --- ADDED 'animate-fade-in' CLASS --- */}
        <div className="card table-container animate-fade-in">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Month</th>
                <th>Gross Salary</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                // --- ADDED CONDITIONAL CLASS FOR DELETION ---
                <tr 
                  key={item.id} 
                  className={item.id === deletingId ? 'row-deleting' : ''}
                >
                  <td>{String(index + 1).padStart(2, '0')}</td>
                  <td>{item.employeeName}</td>
                  <td>{item.department}</td>
                  <td>{item.month}</td>
                  <td>₹ {item.grossSalary.toLocaleString('en-IN')}</td>
                  <td className="net-salary">₹ {item.netSalary.toLocaleString('en-IN')}</td>
                  <td>{getStatusIndicator(item.status)}</td>
                  <td className="actions-cell">
                    <button 
                      className="action-btn" 
                      onClick={() => handleViewDetails(item.id)}
                    >
                      👁️
                    </button>
                    <button 
                      className="action-btn"
                      onClick={() => handleDeleteRow(item.id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* The PayrollDetails component will get its own animation class */}
        <PayrollDetails />
        
      </div>
    </div>
  );
}

export default App;
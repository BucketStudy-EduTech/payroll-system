// src/PayrollDetails.js

import React from 'react';
import './PayrollDetails.css'; // Reuse the same CSS file

function PayrollDetails() {
  return (
    // --- ADDED 'animate-fade-in' CLASS ---
    <div className="card payroll-details-card animate-fade-in"> 
      <h2 className="payroll-details-title">Payroll Details / Generate Payroll</h2>
      
      <div className="table-container">
        <table className="payroll-details-table"> 
          <thead>
            <tr>
              <th>#</th>
              <th>Earnings</th>
              <th>Month/Year</th>
              <th>Deductions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>Employee Information</td>
              <td>Disha Mahajan</td>
              <td>IT</td>
            </tr>
            <tr>
              <td>2</td>
              <td>Department ID:</td>
              <td>
                <select className="filter-select" defaultValue="January 2024">
                  <option>January 2024</option>
                  <option>February 2024</option>
                  <option>March 2024</option>
                </select>
              </td>
              <td>Disha Mahajan</td>
            </tr>
            <tr>
              <td>4</td>
              <td>Allowances</td>
              <td>Basic Salary</td>
              <td>IT</td>
            </tr>
            <tr>
              <td>8</td>
              <td>Allowances (Medical)</td>
              <td>Basic Salary</td>
              <td>Technical team</td>
            </tr>
            <tr>
              <td>19</td>
              <td>Deduction Professional Tax</td>
              <td>Gross Salary</td>
              <td>Credited</td>
            </tr>
            <tr>
              <td>03</td>
              <td>Deduction (TDS/Income Tax)</td>
              <td>Bettidres/Income Tax</td>
              <td>28</td>
            </tr>
            <tr className="net-salary-row">
              <td>01</td>
              <td>Net Salary Payable:</td>
              <td>Total Deductions (Calculated)</td>
              <td>₹ 48,000</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="details-actions">
        <button className="btn btn-primary">&lt; Prev</button>
        <button className="btn btn-secondary">Save Draft</button>
        <button className="btn btn-submit">Submit for approval</button>
      </div>
    </div>
  );
}

export default PayrollDetails;
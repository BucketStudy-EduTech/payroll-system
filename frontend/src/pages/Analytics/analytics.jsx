import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { FaUserTie, FaMoneyBillWave, FaBuilding, FaCalendarAlt } from "react-icons/fa";
import "./analytics.css";


const Dashboard = () => {
  const salaryData = [
    { month: "Jan", salary: 3 },
    { month: "Feb", salary: 5 },
    { month: "Mar", salary: 4 },
    { month: "Apr", salary: 6 },
    { month: "May", salary: 7 },
    { month: "Jun", salary: 8 },
    { month: "Jul", salary: 6 },
    { month: "Aug", salary: 9 },
    { month: "Sep", salary: 11 },
    { month: "Oct", salary: 10 },
    { month: "Nov", salary: 12 },
    { month: "Dec", salary: 14 },
  ];

  const expenseData = [
    { name: "IT", value: 40 },
    { name: "HR", value: 23 },
    { name: "Finance", value: 32 },
    { name: "Marketing", value: 48 },
    { name: "Admin", value: 70 },
  ];

  const COLORS = ["#3b82f6", "#10b981", "#facc15", "#f97316", "#ef4444"];

  const attendanceData = [
    { name: "IT", attendance: 85 },
    { name: "HR", attendance: 75 },
    { name: "Finance", attendance: 82 },
    { name: "Marketing", attendance: 79 },
    { name: "Admin", attendance: 88 },
  ];

  const taxData = [
    { name: "Net Pay", value: 60 },
    { name: "Tax", value: 25 },
    { name: "Allowances", value: 15 },
  ];

  return (
    <div className="dashboard-container">
      <main className="main-content">
        {/* Top Navbar */}
        <div className="top-nav">
          <h2>Payroll Analytics Dashboard</h2>
          <div className="user-info">
            <span>February 2024</span>
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="User"
              className="user-avatar"
            />
          </div>
        </div>

        {/* Metric Cards */}
        <div className="metric-section">
          <h3>Analyze Payroll, Track Performance, Make Smarter Decisions...</h3>
          <div className="metrics">
            <div className="card">
              <div className="card-icon"><FaUserTie size={40} color="#6C63FF" /></div>
              <h4>124</h4>
              <p>Employees</p>
            </div>
            <div className="card">
              <div className="card-icon"><FaMoneyBillWave size={40} color="#FF6B6B" /></div>
              <h4>₹ 45,20,000</h4>
              <p>Total Payroll</p>
            </div>
            <div className="card">
              <div className="card-icon"><FaBuilding size={40} color="#4ECDC4" /></div>
              <h4>5</h4>
              <p>Departments</p>
            </div>
            <div className="card">
              <div className="card-icon"><FaCalendarAlt size={40} color="#FFA500" /></div>
              <h4>₹ 5,60,000</h4>
              <p>This Month Net</p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          {/* Line Chart */}
          <div className="chart-box">
            <h4>Monthly Salary Trend</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="salary"
                  stroke="#3b82f6"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="chart-box">
            <h4>Department Expense Pie</h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={expenseData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={70}
                  label
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="chart-box">
            <h4>Attendance Summary</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="attendance" fill="#60a5fa" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Donut Chart */}
          <div className="chart-box">
            <h4>Tax & Deductions Stats</h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={taxData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                >
                  {taxData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Actions */}
        <div className="recent-actions">
          <h4>Recent Actions</h4>
          <ul>
            <li>Payslip generated for Raj Raj (Sept)</li>
            <li>HR Dept updated 3 employees</li>
            <li>Payslip generated for Raj Raj (Sept)</li>
    <li>HR Dept updated 3 employees</li>
    <li>New employee onboarded: Priya Sharma</li>
    <li>Department budget updated: Marketing</li>
    <li>Salary processed for October 2024</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
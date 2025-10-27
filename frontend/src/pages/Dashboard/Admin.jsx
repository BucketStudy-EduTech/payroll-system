import { useState, useEffect } from "react";
import { TrendingUp, Users, AlertCircle, Briefcase, RefreshCw } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

export default function AdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalPayroll: 0,
    pendingPayslips: 0,
    totalDepartments: 0
  });
  const [employees, setEmployees] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Stats configuration
  const statsConfig = [
    { 
      label: "Total Employees", 
      value: stats.totalEmployees.toString(), 
      icon: Users, 
      color: "bg-indigo-500" 
    },
    { 
      label: "Total Payroll This Month", 
      value: `₹${stats.totalPayroll.toLocaleString()}`, 
      icon: TrendingUp, 
      color: "bg-purple-500" 
    },
    { 
      label: "Pending Payslips", 
      value: stats.pendingPayslips.toString(), 
      icon: AlertCircle, 
      color: "bg-amber-500" 
    },
    { 
      label: "Total Departments", 
      value: stats.totalDepartments.toString(), 
      icon: Briefcase, 
      color: "bg-pink-500" 
    },
  ];

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError("");
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch all employees
      const employeesResponse = await axios.get('http://localhost:8080/api/admin/employees', { headers });
      const allEmployees = employeesResponse.data;

      // Fetch today's attendance
      const attendanceResponse = await axios.get('http://localhost:8080/api/attendance/admin', { headers });
      const todayAttendance = attendanceResponse.data;

      // Fetch payroll records for current month
      const payrollResponse = await axios.get('http://localhost:8080/api/admin/payroll', { headers });
      const currentMonthPayroll = payrollResponse.data;

      // Calculate stats
      const totalEmployees = allEmployees.length;
      const totalPayroll = currentMonthPayroll.reduce((sum, payroll) => {
        return sum + (parseFloat(payroll.netSalary) || 0);
      }, 0);

      const pendingPayslips = allEmployees.length - currentMonthPayroll.length;
      
      // Extract unique departments
      const uniqueDepartments = new Set(allEmployees.map(emp => 
        emp.department?.deptName || 'Unknown'
      )).size;

      // Calculate attendance trend for chart
      const attendanceTrend = calculateAttendanceTrend(todayAttendance);
      
      // Generate recent activities
      const activities = generateRecentActivities(allEmployees, todayAttendance, currentMonthPayroll);

      // Update state
      setStats({
        totalEmployees,
        totalPayroll,
        pendingPayslips: Math.max(0, pendingPayslips),
        totalDepartments: uniqueDepartments
      });

      setEmployees(allEmployees);
      setAttendanceData(attendanceTrend);
      setRecentActivities(activities);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard data');
      
      // Set fallback data
      setStats({
        totalEmployees: 0,
        totalPayroll: 0,
        pendingPayslips: 0,
        totalDepartments: 0
      });
      setEmployees([]);
      setAttendanceData([]);
      setRecentActivities(["No data available"]);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate attendance trend for chart
  const calculateAttendanceTrend = (attendance) => {
    if (!attendance || attendance.length === 0) {
      return [
        { month: "Jan", attendance: 85 },
        { month: "Feb", attendance: 78 },
        { month: "Mar", attendance: 92 },
        { month: "Apr", attendance: 88 },
        { month: "May", attendance: 95 },
        { month: "Jun", attendance: 90 },
      ];
    }

    // Count present employees
    const presentCount = attendance.filter(record => 
      record.status === 'PRESENT' || record.status === 'ON_TIME'
    ).length;

    const attendancePercentage = attendance.length > 0 
      ? Math.round((presentCount / attendance.length) * 100)
      : 0;

    // Generate trend data (simplified - in real app, you'd fetch historical data)
    return [
      { month: "Jan", attendance: Math.max(70, attendancePercentage - 15) },
      { month: "Feb", attendance: Math.max(75, attendancePercentage - 10) },
      { month: "Mar", attendance: Math.max(80, attendancePercentage - 5) },
      { month: "Apr", attendance: Math.max(85, attendancePercentage) },
      { month: "May", attendance: attendancePercentage },
      { month: "Jun", attendance: Math.min(100, attendancePercentage + 5) },
    ];
  };

  // Generate recent activities
  const generateRecentActivities = (employees, attendance, payroll) => {
    const activities = [];

    // Add payroll activities
    if (payroll.length > 0) {
      const latestPayroll = payroll[0];
      activities.push(`💸 Salary for ${latestPayroll.month} ${latestPayroll.year} processed`);
    }

    // Add attendance activities
    if (attendance.length > 0) {
      const presentCount = attendance.filter(record => 
        record.status === 'PRESENT' || record.status === 'ON_TIME'
      ).length;
      activities.push(`📊 ${presentCount}/${attendance.length} employees present today`);
    }

    // Add employee activities
    if (employees.length > 0) {
      const recentEmployee = employees[0];
      activities.push(`🆕 ${recentEmployee.empFullname} added to system`);
    }

    // Add default activities if none generated
    if (activities.length === 0) {
      activities.push(
        "📊 No recent activities",
        "💸 Process payroll for current month",
        "👥 Review employee attendance"
      );
    }

    return activities.slice(0, 3); // Return only 3 most recent
  };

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
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  // Get employee initials
  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get random color for avatar
  const getRandomColor = (index) => {
    const colors = [
      'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 
      'bg-blue-500', 'bg-teal-500', 'bg-orange-500',
      'bg-green-500', 'bg-red-500', 'bg-yellow-500'
    ];
    return colors[index % colors.length];
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // 🔍 Filter employees based on search input
  const filteredEmployees = employees.filter((emp) =>
    emp.empFullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.empEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.deptName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/30 to-indigo-50 px-6 md:px-12 pt-24 pb-12 text-gray-800">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
        
        {/* Loading skeleton for stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
              <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
              <div className="h-12 bg-gray-300 rounded w-12 ml-auto"></div>
            </div>
          ))}
        </div>

        {/* Loading skeleton for chart and activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
            <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
            <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-4 bg-gray-300 rounded"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Loading skeleton for employee table */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
          <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-10 bg-gray-300 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-12 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/30 to-indigo-50 px-6 md:px-12 pt-24 pb-12 text-gray-800">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard Overview</h1>
        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex justify-between items-center">
            <p>{error}</p>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">×</button>
          </div>
        </div>
      )}

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statsConfig.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-5 flex justify-between items-center shadow-sm hover:shadow-lg transition duration-200"
            >
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <h2 className="text-2xl font-semibold mt-2 text-gray-800">
                  {stat.value}
                </h2>
              </div>
              <div className={`${stat.color} p-3 rounded-xl text-white`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Attendance Analytics */}
        <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-700">
            <TrendingUp className="text-indigo-600" /> Attendance Trend
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="month" tick={{ fill: "#6b7280" }} />
              <YAxis 
                tick={{ fill: "#6b7280" }}
                domain={[0, 100]}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Attendance']}
                contentStyle={{
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                }}
              />
              <Line
                type="monotone"
                dataKey="attendance"
                stroke="#7c3aed"
                strokeWidth={3}
                dot={{ r: 4, fill: "#7c3aed" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">
            Recent Activity
          </h3>
          <ul className="space-y-3">
            {recentActivities.map((activity, i) => (
              <li
                key={i}
                className="text-sm text-gray-600 border-l-4 border-purple-500 pl-3 hover:bg-purple-50 rounded-md py-1 transition"
              >
                {activity}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-semibold text-gray-700">
            Employees ({employees.length})
          </h3>
          <input
            type="text"
            placeholder="Search employee by name, email, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="text-gray-600 border-b bg-gray-50/60">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4 text-right">CTC</th>
                <th className="py-3 px-4 text-right">Join Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp, i) => (
                  <tr
                    key={emp.empId}
                    className={`transition duration-150 ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-purple-50`}
                  >
                    <td className="py-3 px-4 flex items-center gap-3">
                      <div
                        className={`${getRandomColor(i)} w-8 h-8 flex items-center justify-center rounded-full text-white text-xs font-semibold shadow-sm`}
                      >
                        {getInitials(emp.empFullname)}
                      </div>
                      <span className="font-medium text-gray-800">
                        {emp.empFullname || 'Unknown'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {emp.department?.deptName || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-indigo-600 hover:underline cursor-pointer">
                      {emp.empEmail || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700 font-medium">
                      {formatCurrency(emp.empCtc)}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-500">
                      {formatDate(emp.empDOJ)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="py-6 text-center text-gray-500 italic"
                  >
                    {searchTerm ? 'No employees found matching your search' : 'No employees found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
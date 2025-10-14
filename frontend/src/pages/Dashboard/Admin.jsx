import { useState } from "react";
import { TrendingUp, Users, AlertCircle, Briefcase } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");

  const stats = [
    { label: "Total Employees", value: "120", icon: Users, color: "bg-indigo-500" },
    { label: "Total Payroll This Month", value: "₹4,50,000", icon: TrendingUp, color: "bg-purple-500" },
    { label: "Pending Payslips", value: "8", icon: AlertCircle, color: "bg-amber-500" },
    { label: "Total Departments", value: "5", icon: Briefcase, color: "bg-pink-500" },
  ];

  const salaryData = [
    { month: "Jan", salary: 4000 },
    { month: "Feb", salary: 3800 },
    { month: "Mar", salary: 4200 },
    { month: "Apr", salary: 4600 },
    { month: "May", salary: 5200 },
    { month: "Jun", salary: 5800 },
  ];

  const employees = [
    { name: "John Doe", dept: "Sales", email: "john@example.com", ctc: "₹50,000", date: "2025-01-15", initials: "JD", color: "bg-indigo-500" },
    { name: "Jane Smith", dept: "Marketing", email: "jane@example.com", ctc: "₹55,000", date: "2024-03-22", initials: "JS", color: "bg-purple-500" },
    { name: "Michael Brown", dept: "Development", email: "michael@example.com", ctc: "₹60,000", date: "2023-11-05", initials: "MB", color: "bg-pink-500" },
    { name: "Sophia Davis", dept: "HR", email: "sophia@example.com", ctc: "₹48,000", date: "2023-09-10", initials: "SD", color: "bg-blue-500" },
    { name: "Liam Johnson", dept: "Finance", email: "liam@example.com", ctc: "₹58,000", date: "2024-01-28", initials: "LJ", color: "bg-teal-500" },
  ];

  const activities = [
    "🆕 New employee John Doe was added",
    "📄 Payslip for May 2025 generated",
    "💸 Salary for May 2025 credited (6h ago)",
  ];

  // 🔍 Filter employees based on search input
  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/30 to-indigo-50 px-6 md:px-12 pt-24 pb-12 text-gray-800">
      {/* Header */}
      <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => {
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
        {/* Salary Analytics */}
        <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-700">
            <TrendingUp className="text-indigo-600" /> Salary Analytics
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={salaryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="month" tick={{ fill: "#6b7280" }} />
              <YAxis tick={{ fill: "#6b7280" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                }}
              />
              <Line
                type="monotone"
                dataKey="salary"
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
            {activities.map((a, i) => (
              <li
                key={i}
                className="text-sm text-gray-600 border-l-4 border-purple-500 pl-3 hover:bg-purple-50 rounded-md py-1 transition"
              >
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-semibold text-gray-700">Employees</h3>
          <input
            type="text"
            placeholder="Search employee by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition"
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
                    key={i}
                    className={`transition duration-150 ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-purple-50`}
                  >
                    <td className="py-3 px-4 flex items-center gap-3">
                      <div
                        className={`${emp.color} w-8 h-8 flex items-center justify-center rounded-full text-white text-xs font-semibold shadow-sm`}
                      >
                        {emp.initials}
                      </div>
                      <span className="font-medium text-gray-800">
                        {emp.name}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{emp.dept}</td>
                    <td className="py-3 px-4 text-indigo-600 hover:underline cursor-pointer">
                      {emp.email}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700 font-medium">
                      {emp.ctc}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-500">
                      {emp.date}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="py-6 text-center text-gray-500 italic"
                  >
                    No employees found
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

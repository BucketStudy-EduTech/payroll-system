import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Icons
const ChartBarIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>;
const ChartPieIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/></svg>;
const TrendingUpIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>;
const UserIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>;
const CalendarIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>;

const EmployeeAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/analytics/employee', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setAnalytics(response.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-lg">{error}</div>
          <button 
            onClick={fetchAnalytics}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600">No analytics data available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Employee Analytics</h1>
              <p className="text-gray-600 mt-2">
                Comprehensive insights for {analytics.employeeName}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">{analytics.department}</p>
              <p className="text-lg font-semibold text-gray-800">{analytics.position}</p>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <MetricCard
            title="Current Month Attendance"
            value={`${analytics.currentMonthStats?.attendancePercentage || 0}%`}
            subtitle={`${analytics.currentMonthStats?.presentDays || 0} of ${analytics.currentMonthStats?.totalWorkingDays || 0} days`}
            icon={<ChartBarIcon className="w-6 h-6" />}
            color="blue"
          />
          <MetricCard
            title="Productivity Score"
            value={`${analytics.productivityScore || 0}%`}
            subtitle="Based on attendance trend"
            icon={<TrendingUpIcon className="w-6 h-6" />}
            color="green"
          />
          <MetricCard
            title="YTD Present Days"
            value={analytics.yearToDateStats?.totalPresent || 0}
            subtitle="Year to Date"
            icon={<CalendarIcon className="w-6 h-6" />}
            color="purple"
          />
          <MetricCard
            title="Avg Attendance"
            value={`${analytics.yearToDateStats?.averageAttendance || 0}%`}
            subtitle="6-month average"
            icon={<UserIcon className="w-6 h-6" />}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Attendance Trend Chart */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <TrendingUpIcon className="w-5 h-5 mr-2 text-blue-600" />
              Attendance Trend (Last 6 Months)
            </h3>
            <AttendanceTrendChart monthlyTrend={analytics.monthlyTrend} />
          </div>

          {/* Attendance Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <ChartPieIcon className="w-5 h-5 mr-2 text-green-600" />
              Current Month Distribution
            </h3>
            <AttendanceDistribution distribution={analytics.attendanceDistribution} />
          </div>
        </div>

        {/* Detailed Statistics Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Monthly Performance Details</h3>
          <MonthlyStatsTable monthlyTrend={analytics.monthlyTrend} />
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard = ({ title, value, subtitle, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-2">{value}</p>
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// Attendance Trend Chart Component
const AttendanceTrendChart = ({ monthlyTrend }) => {
  const maxPercentage = Math.max(...monthlyTrend.map(m => m.attendancePercentage), 100);
  
  return (
    <div className="space-y-4">
      {monthlyTrend.map((month, index) => (
        <div key={index} className="flex items-center space-x-4">
          <div className="w-24 text-sm text-gray-600">
            {month.monthName} {month.year}
          </div>
          <div className="flex-1 bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
              style={{ 
                width: `${(month.attendancePercentage / maxPercentage) * 100}%` 
              }}
            ></div>
          </div>
          <div className="w-16 text-right text-sm font-semibold">
            {month.attendancePercentage}%
          </div>
        </div>
      ))}
    </div>
  );
};

// Attendance Distribution Component
const AttendanceDistribution = ({ distribution }) => {
  const total = Object.values(distribution).reduce((sum, value) => sum + value, 0);
  const colors = {
    present: 'bg-green-500',
    absent: 'bg-red-500',
    halfDay: 'bg-yellow-500',
    leave: 'bg-blue-500'
  };
  
  const labels = {
    present: 'Present',
    absent: 'Absent',
    halfDay: 'Half Day',
    leave: 'Leave'
  };

  return (
    <div className="space-y-4">
      {Object.entries(distribution).map(([key, value]) => (
        <div key={key} className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-4 h-4 rounded ${colors[key]}`}></div>
            <span className="text-sm font-medium text-gray-700">{labels[key]}</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-gray-800">{value} days</span>
            <span className="text-xs text-gray-500 ml-2">
              ({total > 0 ? Math.round((value / total) * 100) : 0}%)
            </span>
          </div>
        </div>
      ))}
      
      {/* Progress Bar Visualization */}
      <div className="mt-6">
        <div className="flex h-4 rounded-full overflow-hidden">
          {Object.entries(distribution).map(([key, value]) => (
            <div
              key={key}
              className={`${colors[key]} transition-all duration-500`}
              style={{ width: `${total > 0 ? (value / total) * 100 : 0}%` }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Monthly Stats Table Component
const MonthlyStatsTable = ({ monthlyTrend }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr className="bg-gray-50">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Month
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Present
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Absent
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Half Days
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Leave
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Total Days
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Attendance %
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {monthlyTrend.map((month, index) => (
            <tr key={index} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {month.monthName} {month.year}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                {month.presentDays}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                {month.absentDays}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">
                {month.halfDays}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                {month.leaveDays}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {month.totalWorkingDays}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  month.attendancePercentage >= 90 
                    ? 'bg-green-100 text-green-800'
                    : month.attendancePercentage >= 80
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {month.attendancePercentage}%
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeAnalytics;
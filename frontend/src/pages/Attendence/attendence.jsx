import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// Icons
const UserIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>;
const CalendarIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>;
const ClockIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
const CheckIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>;
const XIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>;
const ChartIcon = (props) => <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>;

// This component injects all the necessary CSS into the document's head.
const StyleInjector = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

      body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        background-color: #f8f9fa;
        margin: 0;
        color: #212529;
      }

      /* --- Animation --- */
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .animated-component {
        animation: fadeInUp 0.6s ease-out forwards;
        opacity: 0; /* Start hidden */
      }
      
      /* --- Animation Delays --- */
      .attendance-container > h1 { animation-delay: 0.1s; }
      .stats-grid .stat-card:nth-child(1) { animation-delay: 0.2s; }
      .stats-grid .stat-card:nth-child(2) { animation-delay: 0.3s; }
      .stats-grid .stat-card:nth-child(3) { animation-delay: 0.4s; }
      .stats-grid .stat-card:nth-child(4) { animation-delay: 0.5s; }
      .chart-container-modern { animation-delay: 0.6s; }
      .table-wrapper { animation-delay: 0.7s; }

      /* Main container styling */
      .attendance-container {
        width: 100%;
        max-width: 1400px;
        margin: 0 auto;
        padding: 24px 30px;
        display: flex;
        flex-direction: column;
        gap: 24px;
        box-sizing: border-box;
      }

      .attendance-container h1 {
        font-size: 38px;
        font-weight: 600;
        color: #343a40;
        margin: 0;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 24px;
      }

      .stat-card {
        background-color: #ffffff;
        border: 1px solid #dee2e6;
        border-radius: 12px;
        padding: 24px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      
      .stat-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 16px rgba(0, 0, 0, 0.08);
      }

      .stat-card .title {
        font-size: 14px;
        color: #6c757d;
        margin-bottom: 8px;
      }

      .stat-card .value {
        font-size: 36px;
        font-weight: 700;
        color: #212529; /* Default color */
      }

      .stat-card .value.color-blue { color: #007bff; }
      .stat-card .value.color-orange { color: #fd7e14; }
      .stat-card .value.color-green { color: #28a745; }
      .stat-card .value.color-red { color: #dc3545; }
      
      .table-wrapper {
        background-color: #ffffff;
        border: 1px solid #dee2e6;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .table-controls {
        padding: 16px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #e9ecef;
      }
      
      .date-selector-wrapper {
        position: relative;
      }

      .date-selector {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid #ced4da;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 14px;
        background-color: #fff;
        cursor: pointer;
        user-select: none;
      }
      
      .date-picker-dropdown {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        background-color: #fff;
        border: 1px solid #dee2e6;
        border-radius: 12px;
        box-shadow: 0 8px 16px rgba(0,0,0,0.1);
        z-index: 10;
        width: 280px;
        padding: 16px;
      }

      .year-navigator {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        font-weight: 600;
      }

      .year-navigator button {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        padding: 4px 12px;
        border-radius: 8px;
        color: #495057;
      }
      
      .year-navigator button:hover {
        background-color: #f1f3f5;
      }

      .months-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .month-item {
        padding: 12px 8px;
        text-align: center;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 0.2s ease;
        font-size: 14px;
      }

      .month-item:hover {
        background-color: #e9ecef;
      }

      .month-item.selected {
        background-color: #007bff;
        color: #fff;
        font-weight: 500;
      }

      .search-bar {
        position: relative;
      }

      .search-bar input {
        padding: 8px 12px 8px 36px;
        border: 1px solid #ced4da;
        border-radius: 8px;
        font-size: 14px;
        width: 250px;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .search-bar input:focus {
        outline: none;
        border-color: #80bdff;
        box-shadow: 0 0 0 0.2rem rgba(0,123,255,.25);
      }

      .search-bar svg {
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        color: #adb5bd;
      }

      .attendance-table {
        width: 100%;
        border-collapse: collapse;
      }

      .attendance-table th,
      .attendance-table td {
        padding: 16px 24px;
        text-align: left;
        font-size: 14px;
        border-bottom: 1px solid #e9ecef;
      }
      
      .attendance-table tbody tr:last-child td {
          border-bottom: none;
      }

      .attendance-table thead {
        background-color: #f8f9fa;
      }

      .attendance-table th {
        color: #495057;
        font-weight: 600;
      }
      
      .attendance-table tbody tr {
          transition: background-color 0.15s ease-in-out;
      }
      
      .attendance-table tbody tr:hover {
        background-color: #f1f3f5;
      }

      .status {
        padding: 4px 10px;
        border-radius: 16px;
        font-size: 12px;
        font-weight: 600;
        display: inline-block;
        text-transform: capitalize;
      }

      .status-present { background-color: #d4edda; color: #155724; }
      .status-absent { background-color: #fff3cd; color: #856404; }
      .status-late { background-color: #f8d7da; color: #721c24; }
      .status-on_time { background-color: #d4edda; color: #155724; }
      .status-half_day { background-color: #fff3cd; color: #856404; }
      .status-leave { background-color: #d1ecf1; color: #0c5460; }
      
      .action-buttons {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .btn {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .btn-checkin {
        background-color: #28a745;
        color: white;
      }

      .btn-checkin:hover:not(:disabled) {
        background-color: #218838;
      }

      .btn-checkout {
        background-color: #007bff;
        color: white;
      }

      .btn-checkout:hover:not(:disabled) {
        background-color: #0056b3;
      }

      .btn-completed {
        background-color: #6c757d;
        color: white;
        cursor: default;
      }

      .spinner {
        width: 16px;
        height: 16px;
        border: 2px solid transparent;
        border-top: 2px solid currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      .error-message {
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        color: #721c24;
        padding: 12px 16px;
        border-radius: 8px;
        margin-bottom: 16px;
        display: flex;
        justify-content: between;
        align-items: center;
      }

      .error-message button {
        background: none;
        border: none;
        color: #721c24;
        cursor: pointer;
        font-size: 18px;
      }

      .chart-container-modern {
          background-color: #ffffff;
          border: 1px solid #dee2e6;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.05);
          overflow: hidden;
      }
      .chart-title-modern {
          font-size: 20px;
          font-weight: 600;
          color: #343a40;
          margin: 0 0 24px 0;
      }
      .chart-svg-wrapper-modern {
          position: relative;
      }
      .axis-labels-modern text {
          fill: #495057;
          font-size: 13px;
      }
      .grid-lines-modern {
          stroke: #e9ecef;
          stroke-width: 1;
      }
      .bar-modern {
          fill: #007bff;
          transition: all 0.3s ease;
          cursor: pointer;
      }
      .bar-modern:hover {
          fill: #0056b3;
          transform: translateY(-5px);
      }
      .chart-tooltip-modern {
          position: fixed;
          background-color: rgba(33, 37, 41, 0.95);
          color: #fff;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 14px;
          pointer-events: none;
          white-space: nowrap;
          transition: opacity 0.2s ease, transform 0.2s ease;
          z-index: 100;
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          transform: translate(-50%, -120%); 
      }

      /* --- Media Queries --- */
      @media (max-width: 1400px) {
        /* No changes needed here now */
      }
      @media (max-width: 1024px) {
        .stats-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 768px) {
        .attendance-container {
          padding: 16px;
        }
        .stats-grid { grid-template-columns: 1fr; }
        .table-controls {
            flex-direction: column;
            gap: 16px;
            align-items: stretch;
        }
        .search-bar input {
            width: 100%;
            box-sizing: border-box;
        }
        .action-buttons {
          flex-direction: column;
        }
        .attendance-table {
            display: block;
            overflow-x: auto;
            white-space: nowrap;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return null;
};

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthAbbr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// --- Child Components ---

const StatCard = ({ title, value, colorClass = '' }) => (
  <div className="stat-card animated-component">
    <div className="title">{title}</div>
    <div className={`value ${colorClass}`}>{value}</div>
  </div>
);

const ModernAttendanceChart = ({ yearlyData = [] }) => {
    const [tooltip, setTooltip] = useState(null);

    // Use the provided yearly data or create empty data structure
    const dataToUse = yearlyData.length > 0 ? yearlyData : 
        monthAbbr.map(month => ({ month, days: 0 }));

    const svgWidth = 800;
    const svgHeight = 320; 
    const margin = { top: 40, right: 30, bottom: 50, left: 50 };
    const chartWidth = svgWidth - margin.left - margin.right;
    const chartHeight = svgHeight - margin.top - margin.bottom;

    const maxYValue = Math.max(...dataToUse.map(d => d.days), 25);
    const barPadding = 0.4;

    const yAxisLabels = Array.from({ length: Math.ceil(maxYValue / 5) + 1 }, (_, i) => i * 5);

    const handleMouseOver = (event, data) => {
        setTooltip({
            month: data.month,
            value: data.days,
            x: event.clientX,
            y: event.clientY,
        });
    };
    
    const handleMouseMove = (event) => {
        if (tooltip) {
            setTooltip(prev => ({ ...prev, x: event.clientX, y: event.clientY }));
        }
    };

    const handleMouseOut = () => {
        setTooltip(null);
    };

    return (
        <div className="chart-container-modern animated-component">
            <h3 className="chart-title-modern">Yearly Attendance Overview ({new Date().getFullYear()})</h3>
            <div className="chart-svg-wrapper-modern">
                {tooltip && (
                    <div
                        className="chart-tooltip-modern"
                        style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
                    >
                        <strong>{tooltip.month}:</strong> {tooltip.value} days
                    </div>
                )}
                <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="xMidYMid meet">
                    <title>Yearly Attendance Bar Chart</title>
                    <g className="axis-labels-modern">
                        {yAxisLabels.map(label => {
                            const yPos = margin.top + chartHeight - (label / maxYValue) * chartHeight;
                            return (
                                <g key={label}>
                                    <text x={margin.left - 15} y={yPos} dy=".3em">{label}</text>
                                    <line
                                        className="grid-lines-modern"
                                        x1={margin.left} y1={yPos}
                                        x2={margin.left + chartWidth} y2={yPos}
                                        strokeDasharray={label === 0 ? "0" : "5,5"}
                                    />
                                </g>
                            );
                        })}
                    </g>
                    <g className="axis-labels-modern" textAnchor="middle">
                        {dataToUse.map((d, i) => {
                            const barWidth = chartWidth / dataToUse.length;
                            const xPos = margin.left + i * barWidth + barWidth / 2;
                            return <text key={d.month} x={xPos} y={svgHeight - margin.bottom + 20}>{d.month}</text>;
                        })}
                    </g>
                    <g>
                        {dataToUse.map((d, i) => {
                            const barWidth = chartWidth / dataToUse.length;
                            const innerBarWidth = barWidth * (1 - barPadding);
                            const barHeight = (d.days / maxYValue) * chartHeight;
                            const x = margin.left + i * barWidth + (barWidth - innerBarWidth) / 2;
                            const y = margin.top + chartHeight - barHeight;

                            return (
                                <rect
                                    key={d.month}
                                    className="bar-modern"
                                    x={x}
                                    y={y}
                                    width={innerBarWidth}
                                    height={barHeight}
                                    rx="4"
                                    ry="4"
                                    onMouseOver={(e) => handleMouseOver(e, d)}
                                    onMouseMove={handleMouseMove}
                                    onMouseOut={handleMouseOut}
                                />
                            );
                        })}
                    </g>
                </svg>
            </div>
        </div>
    );
};

const AttendanceRow = ({ data, onCheckIn, onCheckOut, loading }) => {
  const getStatusClass = (status) => {
    const statusLower = status ? status.toLowerCase() : 'absent';
    return `status status-${statusLower}`;
  };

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

  const isToday = data.date === new Date().toISOString().split('T')[0];
  const canCheckIn = isToday && !data.checkInTime;
  const canCheckOut = isToday && data.checkInTime && !data.checkOutTime;
  const completed = isToday && data.checkInTime && data.checkOutTime;

  return (
    <tr>
      <td>{new Date(data.date).toLocaleDateString('en-IN')}</td>
      <td><span className={getStatusClass(data.status)}>{data.status || 'ABSENT'}</span></td>
      <td>{formatTime(data.checkInTime)}</td>
      <td>{formatTime(data.checkOutTime)}</td>
      <td>{calculateWorkingHours(data)}</td>
      <td>{data.remarks || '-'}</td>
      <td>
        {isToday && (
          <div className="action-buttons">
            {canCheckIn && (
              <button 
                className="btn btn-checkin"
                onClick={() => onCheckIn()}
                disabled={loading}
              >
                {loading ? <span className="spinner"></span> : <CheckIcon className="w-4 h-4" />}
                {loading ? 'Checking In...' : 'Check In'}
              </button>
            )}
            {canCheckOut && (
              <button 
                className="btn btn-checkout"
                onClick={() => onCheckOut()}
                disabled={loading}
              >
                {loading ? <span className="spinner"></span> : <ClockIcon className="w-4 h-4" />}
                {loading ? 'Checking Out...' : 'Check Out'}
              </button>
            )}
            {completed && (
              <button className="btn btn-completed" disabled>
                <CheckIcon className="w-4 h-4" />
                Completed
              </button>
            )}
          </div>
        )}
      </td>
    </tr>
  );
};

const DatePicker = ({ currentDate, onChange }) => {
    const [year, setYear] = useState(currentDate.getFullYear());

    const selectMonth = (monthIndex) => {
        onChange(new Date(year, monthIndex, 1));
    };

    return (
        <div className="date-picker-dropdown">
            <div className="year-navigator">
                <button onClick={() => setYear(year - 1)}>‹</button>
                <span>{year}</span>
                <button onClick={() => setYear(year + 1)}>›</button>
            </div>
            <div className="months-grid">
                {monthAbbr.map((month, index) => (
                    <div
                        key={month}
                        className={`month-item ${currentDate.getFullYear() === year && currentDate.getMonth() === index ? 'selected' : ''}`}
                        onClick={() => selectMonth(index)}
                    >
                        {month}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Main App Component ---

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDatePickerOpen, setDatePickerOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState([]);
  const [yearlyAttendanceData, setYearlyAttendanceData] = useState([]); // NEW: Separate state for yearly data
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [yearlyLoading, setYearlyLoading] = useState(false); // NEW: Separate loading for yearly data
  const [checkInOutLoading, setCheckInOutLoading] = useState(false);
  const [error, setError] = useState('');
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [statsData, setStatsData] = useState({
    attendancePercentage: '0%',
    totalWorkingDays: 0,
    presentDays: 0,
    absentDays: 0,
  });
  const datePickerRef = useRef(null);
  
  const handleDateChange = (newDate) => {
    setCurrentDate(newDate);
    setDatePickerOpen(false);
    fetchAttendanceData(newDate); // Only fetch table data for selected month
    // Don't refetch yearly data - it stays the same
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
        if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
            setDatePickerOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    fetchEmployeeInfo();
    fetchYearlyAttendanceData(); // Fetch yearly data on component mount
    fetchAttendanceData(currentDate); // Fetch current month data
  }, []);

  const fetchEmployeeInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please login first');
        return;
      }

      console.log('🔍 Fetching employee info...');

      // Try the employee profile endpoint
      try {
        const response = await axios.get('http://localhost:8080/api/employee/profile', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.data) {
          const employeeInfo = response.data;
          console.log('✅ Employee info loaded:', employeeInfo);
          setEmployeeInfo(employeeInfo);
          localStorage.setItem('employeeInfo', JSON.stringify(employeeInfo));
          return;
        }
      } catch (profileError) {
        console.log('❌ Profile endpoint failed:',);
      }

      // Fallback: Try to get from user context
      //setError('Could not load employee profile. Using demo mode.');
      
      // Set demo employee info
      const demoEmployee = {
        empId: 1,
        empFullname: 'Employee',
        empEmail: 'demo@company.com',
        empDepartment: 'IT'
      };
      
      setEmployeeInfo(demoEmployee);
      localStorage.setItem('employeeInfo', JSON.stringify(demoEmployee));
      
    } catch (err) {
      console.error('❌ Error fetching employee info:', err);
      setError('Failed to load employee information');
    }
  };

  // NEW: Separate function to fetch yearly data for the graph
  const fetchYearlyAttendanceData = async () => {
    try {
      setYearlyLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        return;
      }

      const currentYear = new Date().getFullYear();
      console.log(`📊 Fetching yearly attendance data for ${currentYear}`);

      // Fetch data for the entire current year (no month filter)
      const response = await axios.get(
        `http://localhost:8080/api/attendance/employee?year=${currentYear}`, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      
      console.log('✅ Yearly attendance data received:', response.data);
      setYearlyAttendanceData(response.data || []);
      
    } catch (err) {
      console.error('❌ Error fetching yearly attendance data:', err);
      // Don't show error for yearly data - use empty array as fallback
      setYearlyAttendanceData([]);
    } finally {
      setYearlyLoading(false);
    }
  };

  // Modified: Only fetches data for the selected month (table data)
  const fetchAttendanceData = async (date) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please login again');
        return;
      }

      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      
      console.log(`📅 Fetching table data for ${month}/${year}`);

      // Use the employee-specific endpoint with month filter
      const response = await axios.get(
        `http://localhost:8080/api/attendance/employee?month=${month}&year=${year}`, 
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      
      console.log('✅ Table data received:', response.data);
      
      setAttendanceData(response.data || []);
      calculateStats(response.data || [], month, year);
      
    } catch (err) {
      console.error('❌ Error fetching table data:', err);
      
      if (err.response?.status === 403) {
        setError('Access denied. Please check your permissions.');
      } else if (err.response?.status === 404) {
        setError('Employee not found. Please contact administrator.');
      } else if (err.response?.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        localStorage.removeItem('employeeInfo');
      } else {
        setError('Failed to load attendance data');
      }
      
      // Fallback to empty data
      setAttendanceData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data, month, year) => {
    const totalDays = new Date(year, month, 0).getDate();
    const presentDays = data.filter(record => 
      record.status === 'PRESENT' || record.status === 'ON_TIME'
    ).length;
    const absentDays = data.filter(record => record.status === 'ABSENT').length;
    const attendancePercentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : 0;

    setStatsData({
      attendancePercentage: `${attendancePercentage}%`,
      totalWorkingDays: totalDays,
      presentDays,
      absentDays,
    });
  };

  const handleCheckIn = async () => {
    try {
      setCheckInOutLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('No authentication token found. Please login again.');
        return;
      }

      const requestData = { 
        empId: employeeInfo?.empId 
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
      
      // Refresh both table data and yearly data
      await fetchAttendanceData(currentDate);
      await fetchYearlyAttendanceData();
    } catch (err) {
      console.error('Check-in error:', err);
      let errorMessage = 'Failed to check in';
      
      if (err.response?.status === 400) {
        if (err.response.data?.includes?.('already checked in') || 
            err.response.data?.message?.includes?.('already checked in')) {
          errorMessage = 'You have already checked in today';
          await fetchAttendanceData(currentDate);
        } else {
          errorMessage = err.response.data?.message || err.response.data || 'Bad request';
        }
      } else if (err.response?.data) {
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
      setCheckInOutLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setCheckInOutLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('No authentication token found. Please login again.');
        return;
      }

      const requestData = { 
        empId: employeeInfo?.empId 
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
      
      // Refresh both table data and yearly data
      await fetchAttendanceData(currentDate);
      await fetchYearlyAttendanceData();
    } catch (err) {
      console.error('Check-out error:', err);
      let errorMessage = 'Failed to check out';
      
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
      setCheckInOutLoading(false);
    }
  };

  const filteredData = attendanceData.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Prepare chart data from YEARLY attendance data (not monthly)
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const monthData = yearlyAttendanceData.filter(item => {
      if (!item.date) return false;
      const itemDate = new Date(item.date);
      return itemDate.getMonth() === i;
    });
    const presentDays = monthData.filter(item => 
      item.status === 'PRESENT' || item.status === 'ON_TIME'
    ).length;
    return {
      month: monthAbbr[i],
      days: presentDays
    };
  });

  return (
    <>
      <StyleInjector />
      <div className="attendance-container">
        <h1 className="animated-component">
          Attendance {employeeInfo && `- ${employeeInfo.empFullname}`}
        </h1>
        
        {error && (
          <div className="error-message">
            <span>{error}</span>
            <button onClick={() => setError('')}>
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}
        
        <div className="stats-grid">
          <StatCard title="Attendance %" value={statsData.attendancePercentage} colorClass="color-blue" />
          <StatCard title="Total Working Days" value={statsData.totalWorkingDays} colorClass="color-orange" />
          <StatCard title="Present Days" value={statsData.presentDays} colorClass="color-green" />
          <StatCard title="Absent Days" value={statsData.absentDays} colorClass="color-red" />
        </div>

        {/* Graph shows yearly data - not affected by month selection */}
        <ModernAttendanceChart yearlyData={chartData} />

        {/* Table shows filtered data based on selected month */}
        <div className="table-wrapper animated-component">
          <div className="table-controls">
            <div className="date-selector-wrapper" ref={datePickerRef}>
              <div className="date-selector" onClick={() => setDatePickerOpen(!isDatePickerOpen)}>
                <span>{`${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`}</span>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"></path></svg>
              </div>
               {isDatePickerOpen && (
                 <DatePicker 
                    currentDate={currentDate}
                    onChange={handleDateChange}
                 />
               )}
            </div>
            <div className="search-bar">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Working Hours</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <span className="spinner" style={{ display: 'inline-block', marginRight: '8px' }}></span>
                    Loading attendance data...
                  </td>
                </tr>
              ) : filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <AttendanceRow 
                    key={index} 
                    data={item} 
                    onCheckIn={handleCheckIn}
                    onCheckOut={handleCheckOut}
                    loading={checkInOutLoading}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
                    No attendance records found for {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default App;
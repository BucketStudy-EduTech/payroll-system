import React, { useState, useEffect, useRef } from 'react';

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
        /* CHANGED: Removed padding from body to be handled by container */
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

      /* CHANGED: This is the main fix for the layout overflow issue */
      .attendance-container {
        width: 100%;
        max-width: 1400px; /* Sets a max width */
        margin: 0 auto;     /* Centers the container */
        padding: 24px 30px;/* Adds space on the sides */
        display: flex;
        flex-direction: column;
        gap: 24px;
        box-sizing: border-box;
      }

      .attendance-container h1 {
        font-size: 38px; /* CHANGED: Reduced font size */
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
          padding: 16px; /* Adjust padding for small screens */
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

const ModernAttendanceChart = () => {
    const [tooltip, setTooltip] = useState(null);

    const monthlyData = [
        { month: 'Jan', days: 21 }, { month: 'Feb', days: 19 }, { month: 'Mar', days: 22 },
        { month: 'Apr', days: 20 }, { month: 'May', days: 21 }, { month: 'Jun', days: 18 },
        { month: 'Jul', days: 20 }, { month: 'Aug', days: 19 }, { month: 'Sep', days: 21 },
        { month: 'Oct', days: 21 }, { month: 'Nov', days: 20 }, { month: 'Dec', days: 18 }
    ];

    const svgWidth = 800;
    const svgHeight = 320; 
    const margin = { top: 40, right: 30, bottom: 50, left: 50 };
    const chartWidth = svgWidth - margin.left - margin.right;
    const chartHeight = svgHeight - margin.top - margin.bottom;

    const maxYValue = 25;
    const barPadding = 0.4;

    const yAxisLabels = [0, 5, 10, 15, 20, 25];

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
            <h3 className="chart-title-modern">Yearly Attendance Overview (2025)</h3>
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
                        {monthlyData.map((d, i) => {
                            const barWidth = chartWidth / monthlyData.length;
                            const xPos = margin.left + i * barWidth + barWidth / 2;
                            return <text key={d.month} x={xPos} y={svgHeight - margin.bottom + 20}>{d.month}</text>;
                        })}
                    </g>
                    <g>
                        {monthlyData.map((d, i) => {
                            const barWidth = chartWidth / monthlyData.length;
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

const AttendanceRow = ({ data }) => {
  const getStatusClass = (status) => {
    const statusLower = status.toLowerCase();
    return `status status-${statusLower}`;
  };

  return (
    <tr>
      <td>{data.date}</td>
      <td><span className={getStatusClass(data.status)}>{data.status}</span></td>
      <td>{data.checkIn}</td>
      <td>{data.checkOut}</td>
      <td>{data.totalHours}</td>
      <td>{data.remarks}</td>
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
  const [currentDate, setCurrentDate] = useState(new Date('2025-10-01'));
  const datePickerRef = useRef(null);
  
  const handleDateChange = (newDate) => {
    setCurrentDate(newDate);
    setDatePickerOpen(false);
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

  const statsData = {
    attendancePercentage: '95%',
    totalWorkingDays: 22,
    presentDays: 21,
    absentDays: 1,
  };

  const attendanceLog = [
    { id: 1, date: '01 Oct 2025', status: 'Present', checkIn: '9:05 AM', checkOut: '6:10 PM', totalHours: '8h 10m', remarks: '-' },
    { id: 2, date: '02 Oct 2025', status: 'Absent', checkIn: '-', checkOut: '-', totalHours: '0', remarks: 'Holiday' },
    { id: 3, date: '03 Oct 2025', status: 'Late', checkIn: '9:45 AM', checkOut: '6:15 PM', totalHours: '7h 30m', remarks: 'Traffic' },
    { id: 4, date: '04 Oct 2025', status: 'Present', checkIn: '9:25 AM', checkOut: '6:05 PM', totalHours: '8h 10m', remarks: '-' },
    { id: 5, date: '05 Oct 2025', status: 'Present', checkIn: '9:02 AM', checkOut: '6:01 PM', totalHours: '8h 01m', remarks: '-' },
    { id: 6, date: '06 Oct 2025', status: 'Absent', checkIn: '-', checkOut: '-', totalHours: '0', remarks: 'Sick Leave' },
    { id: 7, date: '07 Oct 2025', status: 'Present', checkIn: '9:10 AM', checkOut: '6:15 PM', totalHours: '8h 05m', remarks: '-' },
  ];

  const filteredData = attendanceLog.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <>
      <StyleInjector />
      <div className="attendance-container">
        <h1 className="animated-component">Attendance</h1>
        
        <div className="stats-grid">
          <StatCard title="Attendance %" value={statsData.attendancePercentage} colorClass="color-blue" />
          <StatCard title="Total Working Days" value={statsData.totalWorkingDays} colorClass="color-orange" />
          <StatCard title="Present Days" value={statsData.presentDays} colorClass="color-green" />
          <StatCard title="Absent Days" value={statsData.absentDays} colorClass="color-red" />
        </div>

        <ModernAttendanceChart />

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
                <th>Total Hours</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(item => <AttendanceRow key={item.id} data={item} />)}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default App;
package com.payroll.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.payroll.DTO.AttendanceTrendDTO;
import com.payroll.DTO.EmployeeAnalyticsDTO;
import com.payroll.DTO.MonthlyStatsDTO;
import com.payroll.Entity.Attendance;
import com.payroll.Entity.AttendanceStatus;
import com.payroll.Entity.Employee;
import com.payroll.Repository.AttendanceRepository;

@Service
public class AnalyticsService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeService employeeService;

    public EmployeeAnalyticsDTO getEmployeeAnalytics(String username) {
        Employee employee = employeeService.getEmployeeByUsername(username)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        LocalDate now = LocalDate.now();
        YearMonth currentYearMonth = YearMonth.now();
        LocalDate startOfMonth = currentYearMonth.atDay(1);
        LocalDate endOfMonth = currentYearMonth.atEndOfMonth();

        // Get current month attendance
        List<Attendance> currentMonthAttendance = attendanceRepository
                .findByEmployeeEmpIdAndDateBetween(employee.getEmpId(), startOfMonth, endOfMonth);

        // Get last 6 months data for trend
        List<MonthlyStatsDTO> monthlyTrend = getLastSixMonthsTrend(employee.getEmpId());

        // Calculate statistics
        Map<String, Object> stats = calculateStatistics(currentMonthAttendance, monthlyTrend);

        return EmployeeAnalyticsDTO.builder()
                .employeeId(employee.getEmpId())
                .employeeName(employee.getEmpFullname())
                .department(employee.getEmpDepartment())
                .position(employee.getEmpPosition())
                .currentMonthStats((MonthlyStatsDTO) stats.get("currentMonthStats"))
                .monthlyTrend(monthlyTrend)
                .attendanceDistribution((Map<String, Integer>) stats.get("attendanceDistribution"))
                .productivityScore((Double) stats.get("productivityScore"))
                .yearToDateStats((Map<String, Object>) stats.get("yearToDateStats"))
                .build();
    }

    private List<MonthlyStatsDTO> getLastSixMonthsTrend(Long empId) {
        List<MonthlyStatsDTO> trend = new ArrayList<>();
        YearMonth current = YearMonth.now();
        
        for (int i = 5; i >= 0; i--) {
            YearMonth month = current.minusMonths(i);
            LocalDate startDate = month.atDay(1);
            LocalDate endDate = month.atEndOfMonth();
            
            List<Attendance> monthlyAttendance = attendanceRepository
                    .findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
            
            MonthlyStatsDTO monthlyStats = calculateMonthlyStats(monthlyAttendance, month);
            trend.add(monthlyStats);
        }
        
        return trend;
    }

    private MonthlyStatsDTO calculateMonthlyStats(List<Attendance> attendance, YearMonth month) {
        long presentDays = attendance.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.PRESENT || a.getStatus() == AttendanceStatus.ON_TIME)
                .count();
        long absentDays = attendance.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.ABSENT)
                .count();
        long halfDays = attendance.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.HALF_DAY)
                .count();
        long leaveDays = attendance.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.LEAVE)
                .count();

        int totalWorkingDays = month.lengthOfMonth(); // Simplified - should exclude weekends/holidays
        double attendancePercentage = totalWorkingDays > 0 ? 
                (presentDays + (halfDays * 0.5)) / totalWorkingDays * 100 : 0;

        return MonthlyStatsDTO.builder()
                .month(month.getMonthValue())
                .year(month.getYear())
                .monthName(month.getMonth().toString())
                .presentDays((int) presentDays)
                .absentDays((int) absentDays)
                .halfDays((int) halfDays)
                .leaveDays((int) leaveDays)
                .totalWorkingDays(totalWorkingDays)
                .attendancePercentage(Math.round(attendancePercentage * 100.0) / 100.0)
                .build();
    }

    private Map<String, Object> calculateStatistics(List<Attendance> currentMonthAttendance, 
                                                   List<MonthlyStatsDTO> monthlyTrend) {
        Map<String, Object> stats = new HashMap<>();
        
        // Current month stats
        YearMonth currentMonth = YearMonth.now();
        MonthlyStatsDTO currentMonthStats = calculateMonthlyStats(currentMonthAttendance, currentMonth);
        stats.put("currentMonthStats", currentMonthStats);

        // Attendance distribution
        Map<String, Integer> distribution = new HashMap<>();
        distribution.put("present", currentMonthStats.getPresentDays());
        distribution.put("absent", currentMonthStats.getAbsentDays());
        distribution.put("halfDay", currentMonthStats.getHalfDays());
        distribution.put("leave", currentMonthStats.getLeaveDays());
        stats.put("attendanceDistribution", distribution);

        // Productivity score (simplified calculation)
        double avgAttendance = monthlyTrend.stream()
                .mapToDouble(MonthlyStatsDTO::getAttendancePercentage)
                .average()
                .orElse(0.0);
        double productivityScore = Math.min(100.0, avgAttendance * 0.8 + 
                (currentMonthStats.getAttendancePercentage() * 0.2));
        stats.put("productivityScore", Math.round(productivityScore * 100.0) / 100.0);

        // Year-to-date stats
        Map<String, Object> ytdStats = new HashMap<>();
        ytdStats.put("totalPresent", monthlyTrend.stream().mapToInt(MonthlyStatsDTO::getPresentDays).sum());
        ytdStats.put("totalAbsent", monthlyTrend.stream().mapToInt(MonthlyStatsDTO::getAbsentDays).sum());
        ytdStats.put("averageAttendance", Math.round(avgAttendance * 100.0) / 100.0);
        stats.put("yearToDateStats", ytdStats);

        return stats;
    }

    public List<AttendanceTrendDTO> getMonthlyAttendanceTrend(String username) {
        Employee employee = employeeService.getEmployeeByUsername(username)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        List<MonthlyStatsDTO> monthlyTrend = getLastSixMonthsTrend(employee.getEmpId());
        
        List<AttendanceTrendDTO> trend = new ArrayList<>();
        for (MonthlyStatsDTO monthlyStat : monthlyTrend) {
            trend.add(AttendanceTrendDTO.builder()
                    .month(monthlyStat.getMonthName() + " " + monthlyStat.getYear())
                    .attendancePercentage(monthlyStat.getAttendancePercentage())
                    .presentDays(monthlyStat.getPresentDays())
                    .workingDays(monthlyStat.getTotalWorkingDays())
                    .build());
        }
        
        return trend;
    }
}
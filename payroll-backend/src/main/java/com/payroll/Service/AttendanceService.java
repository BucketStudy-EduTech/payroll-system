package com.payroll.Service;

import com.payroll.Entity.Attendance;
import com.payroll.Entity.Employee;
import com.payroll.Exception.ResourceNotFoundException;
import com.payroll.Repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service layer for Attendance Management.
 * Handles data access and aggregation (summaries).
 */
@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;
    
    @Autowired
    private EmployeeService employeeService; // To look up Employee entities

    // --- CRUD Operations for Admin (Manual Update) ---
    
    public Attendance saveAttendance(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }
    
    public Attendance findById(Long id) {
        return attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found with ID: " + id));
    }
    
    // --- Core Logic for Payroll and Reporting ---

    /**
     * Logic: Aggregates attendance records for a single employee for a given month.
     * This method is the primary input for the Payroll calculation service.
     * * @param employeeId The ID of the employee.
     * @param year The year (e.g., 2025).
     * @param month The month (1-12).
     * @return A map summarizing attendance counts (e.g., {PRESENT=20, ABSENT=2, LEAVE=0})
     */
    public Map<String, Long> getMonthlyAttendanceSummary(Long employeeId, int year, int month) {
        Employee employee = employeeService.findEmployeeById(employeeId);
        
        // 1. Define the start and end dates of the month
        LocalDate startMonth = LocalDate.of(year, month, 1);
        LocalDate endMonth = startMonth.withDayOfMonth(startMonth.lengthOfMonth());

        // 2. Fetch all relevant records from the database
        List<Attendance> records = attendanceRepository
                .findByEmployeeAndAttendanceDateBetween(employee, startMonth, endMonth);

        // 3. Aggregate the data (Business Logic)
        // Group the records by their 'status' and count the occurrences.
        Map<String, Long> summary = records.stream()
                .collect(Collectors.groupingBy(Attendance::getStatus, Collectors.counting()));
        
        return summary;
    }
}
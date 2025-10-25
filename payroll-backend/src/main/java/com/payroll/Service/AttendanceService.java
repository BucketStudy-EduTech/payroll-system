package com.payroll.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.Month;
import java.time.Year;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.payroll.DTO.AttendanceSummaryDTO;
import com.payroll.DTO.ManualAttendanceRequest;
import com.payroll.Entity.Attendance;
import com.payroll.Entity.AttendanceStatus;
import com.payroll.Entity.Employee;
import com.payroll.Repository.AttendanceRepository;
import com.payroll.Repository.EmployeeRepository;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    // --- 1. CHECK-IN LOGIC ---
    public Attendance recordCheckIn(Long empId) {
        LocalDate today = LocalDate.now();
        
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + empId));
        
        Optional<Attendance> existingRecord = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today);

        if (existingRecord.isPresent()) {
            throw new RuntimeException("Employee already checked in today.");
        }

        Attendance attendance = new Attendance();
        attendance.setEmployee(employee);
        attendance.setDate(today);
        attendance.setCheckInTime(LocalDateTime.now());
        attendance.setStatus(AttendanceStatus.ON_TIME);

        return attendanceRepository.save(attendance);
    }

    // --- 2. CHECK-OUT LOGIC ---
    public Attendance recordCheckOut(Long empId) {
        LocalDate today = LocalDate.now();
        
        Attendance record = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today)
                .orElseThrow(() -> new RuntimeException("No check-in record found for today."));

        if (record.getCheckOutTime() != null) {
            throw new RuntimeException("Employee already checked out today.");
        }

        record.setCheckOutTime(LocalDateTime.now());

        return attendanceRepository.save(record);
    }
    
    // --- 3. MANUAL ATTENDANCE ENTRY ---
    public Attendance recordManualAttendance(ManualAttendanceRequest request) {
    try {
        // 1. Employee fetch karein
        Employee employee = employeeRepository.findById(request.getEmpId())
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + request.getEmpId()));

        LocalDate recordDate = LocalDate.parse(request.getDate());

        // 2. Existing record check karein (Update ya Create)
        Optional<Attendance> existingRecordOptional = attendanceRepository
            .findByEmployeeEmpIdAndDate(request.getEmpId(), recordDate);

        Attendance attendance;
        
        if (existingRecordOptional.isPresent()) {
            attendance = existingRecordOptional.get();
        } else {
            attendance = new Attendance();
            attendance.setEmployee(employee);
            attendance.setDate(recordDate);
        }

        // 3. Status set karein
        AttendanceStatus newStatus = AttendanceStatus.valueOf(request.getStatus());
        attendance.setStatus(newStatus);
        
        // 4. Times set karein (Handles null/empty times)
        if (newStatus == AttendanceStatus.ABSENT || newStatus == AttendanceStatus.LEAVE) {
            attendance.setCheckInTime(null);
            attendance.setCheckOutTime(null);
        } else {
            // Set Check-In Time - handle empty strings
            if (request.getCheckInTime() != null && !request.getCheckInTime().isEmpty() && !request.getCheckInTime().isBlank()) {
                try {
                    LocalTime checkInTime = LocalTime.parse(request.getCheckInTime());
                    attendance.setCheckInTime(LocalDateTime.of(recordDate, checkInTime));
                } catch (Exception e) {
                    System.err.println("Error parsing check-in time: " + e.getMessage());
                    attendance.setCheckInTime(null);
                }
            } else {
                attendance.setCheckInTime(null);
            }
            
            // Set Check-Out Time - handle empty strings
            if (request.getCheckOutTime() != null && !request.getCheckOutTime().isEmpty() && !request.getCheckOutTime().isBlank()) {
                try {
                    LocalTime checkOutTime = LocalTime.parse(request.getCheckOutTime());
                    attendance.setCheckOutTime(LocalDateTime.of(recordDate, checkOutTime));
                } catch (Exception e) {
                    System.err.println("Error parsing check-out time: " + e.getMessage());
                    attendance.setCheckOutTime(null);
                }
            } else {
                attendance.setCheckOutTime(null);
            }
        }
        
        // 5. Save karein
        return attendanceRepository.save(attendance);
        
    } catch (Exception e) {
        System.err.println("Error in recordManualAttendance: " + e.getMessage());
        e.printStackTrace();
        throw new RuntimeException("Failed to save manual attendance: " + e.getMessage());
    }
}
    
    // --- 4. ATTENDANCE HISTORY ---
    public List<Attendance> getAttendanceHistoryByEmployeeId(Long empId) {
        LocalDate startDate = LocalDate.of(2025, 1, 1);
        LocalDate endDate = LocalDate.of(2025, 12, 31);

        return attendanceRepository.findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
    }

    /**
     * Fetch all attendance records for a specific date (for Admin Dashboard).
     */
    public List<Attendance> getTodaysAttendanceForAllEmployees(LocalDate date) {
        return attendanceRepository.findAllByDate(date);
    }

    // In AttendanceService.java

public AttendanceSummaryDTO getAttendanceSummary(Long empId, Month month, Year year) {
    LocalDate startDate = LocalDate.of(year.getValue(), month.getValue(), 1);
    LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
    
    List<Attendance> monthlyAttendance = attendanceRepository
            .findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
    
    Employee employee = employeeRepository.findById(empId)
            .orElseThrow(() -> new RuntimeException("Employee not found"));
    
    // Calculate total working days (excluding weekends)
    long totalWorkingDays = 0;
    LocalDate currentDate = startDate;
    while (!currentDate.isAfter(endDate)) {
        DayOfWeek day = currentDate.getDayOfWeek();
        if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
            totalWorkingDays++;
        }
        currentDate = currentDate.plusDays(1);
    }
    
    // Count attendance status
    long presentDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.PRESENT || 
                          att.getStatus() == AttendanceStatus.ON_TIME)
            .count();
    
    long halfDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.HALF_DAY)
            .count();
    
    long leaveDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.LEAVE)
            .count();
    
    long absentDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.ABSENT)
            .count();
    
    // Calculate attendance percentage
    double attendanceDays = presentDays + (halfDays * 0.5);
    double attendancePercentage = totalWorkingDays > 0 ? 
            (attendanceDays / totalWorkingDays) * 100 : 0;
    
    // Generate remarks
    String remarks = generateAttendanceRemarks(attendancePercentage, presentDays, absentDays);
    
    return new AttendanceSummaryDTO(
            empId,
            employee.getEmpFullname(),
            month.getValue(),
            year.getValue(),
            (int) totalWorkingDays,
            (int) presentDays,
            (int) halfDays,
            (int) leaveDays,
            (int) absentDays,
            Math.round(attendancePercentage * 100.0) / 100.0, // Round to 2 decimal places
            remarks
    );
}

private String generateAttendanceRemarks(double percentage, long presentDays, long absentDays) {
    if (percentage >= 95) return "Excellent Attendance";
    if (percentage >= 90) return "Very Good Attendance";
    if (percentage >= 85) return "Good Attendance";
    if (percentage >= 80) return "Satisfactory Attendance";
    if (percentage >= 75) return "Needs Improvement";
    if (percentage >= 60) return "Poor Attendance";
    return "Very Poor Attendance - Requires Attention";
}
}
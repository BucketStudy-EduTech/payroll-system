package com.payroll.Controller;

import java.time.LocalDate;
import java.time.Month;
import java.time.Year;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.DTO.AttendanceSummaryDTO;
import com.payroll.DTO.CheckInOutRequest;
import com.payroll.DTO.ManualAttendanceRequest;
import com.payroll.Entity.Attendance;
import com.payroll.Entity.Employee;
import com.payroll.Repository.AttendanceRepository;
import com.payroll.Service.AttendanceService;
import com.payroll.Service.EmployeeService;

// Remove these problematic imports and use simpler error handling
// import java.util.Map;
// import java.util.HashMap;
// import java.time.LocalDateTime;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private EmployeeService employeeService;

    @Autowired 
    private AttendanceRepository attendanceRepository;


    /**
     * POST: Check-in time record kare.
     * URL: /api/attendance/check-in
     */
    @PostMapping("/check-in")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> checkIn(@RequestBody CheckInOutRequest request) {
        try {
            System.out.println("Check-in request received for empId: " + request.getEmpId());
            Attendance record = attendanceService.recordCheckIn(request.getEmpId());
            return new ResponseEntity<>(record, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            System.err.println("Check-in error: " + e.getMessage());
            
            // Simple error response without complex imports
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Check-in failed: " + e.getMessage());
        }
    }

    /**
     * POST: Check-out time record kare.
     * URL: /api/attendance/check-out
     */
    @PostMapping("/check-out")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> checkOut(@RequestBody CheckInOutRequest request) {
        try {
            System.out.println("Check-out request received for empId: " + request.getEmpId());
            Attendance record = attendanceService.recordCheckOut(request.getEmpId());
            return ResponseEntity.ok(record);
        } catch (RuntimeException e) {
            System.err.println("Check-out error: " + e.getMessage());
            
            // Simple error response without complex imports
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Check-out failed: " + e.getMessage());
        }
    }

    /**
     * POST: Admin ke liye manual attendance entry add/update karein.
     * URL: /api/attendance/admin/manual-entry
     */
    @PostMapping("/admin/manual-entry")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Attendance> manualAttendanceEntry(@RequestBody ManualAttendanceRequest request) {
        try {
            Attendance record = attendanceService.recordManualAttendance(request);
            return new ResponseEntity<>(record, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            // This is the line that captures the database error (e.g., 'Field emp_id doesn't have a default value')
            System.err.println("Error in manual attendance entry: " + e.getMessage()); 
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * GET: Get today's attendance for all employees (For Admin Dashboard Summary)
     * URL: /api/attendance/admin
     * This endpoint was missing and caused the 403/404/405 error on the frontend fetchTodaysAttendance.
     */
    @GetMapping("/admin") 
    @PreAuthorize("hasAuthority('ADMIN')") 
    public ResponseEntity<List<Attendance>> getTodaysAttendanceForAllEmployees() {
        try {
            // Need a new service method to fetch all records for today
            List<Attendance> todayRecords = attendanceService.getTodaysAttendanceForAllEmployees(LocalDate.now()); 
            if (todayRecords.isEmpty()) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.ok(todayRecords);
        } catch (Exception e) {
            System.err.println("Error fetching today's attendance: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * GET: Admin ke liye employee ki attendance history dekhein (filtered by ID).
     * URL: /api/attendance/admin/employee/{empId}
     */
    @GetMapping("/admin/employee/{empId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<List<Attendance>> getEmployeeAttendanceHistory(@PathVariable Long empId) {
        Optional<Employee> employee = employeeService.getEmployeeById(empId);
        if (employee.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<Attendance> history = attendanceService.getAttendanceHistoryByEmployeeId(empId);

        if (history.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(history);
    }

    /**
 * GET: Get attendance summary for payroll calculation
 * URL: /api/attendance/summary/{empId}/{month}/{year}
 */
@GetMapping("/summary/{empId}/{month}/{year}")
@PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
public ResponseEntity<AttendanceSummaryDTO> getAttendanceSummary(
        @PathVariable Long empId,
        @PathVariable Month month,
        @PathVariable Year year) {
    try {
        AttendanceSummaryDTO summary = attendanceService.getAttendanceSummary(empId, month, year);
        return ResponseEntity.ok(summary);
    } catch (RuntimeException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
    }
}

@GetMapping("/employee")
    //@PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<List<Attendance>> getEmployeeAttendance(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        try {
            // Get current employee ID from security context
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            System.out.println("🔍 Fetching attendance for user: " + username); // Debug log
            
            // Find employee by username/email
            Optional<Employee> employee = employeeService.getEmployeeByUsername(username);
            if (employee.isEmpty()) {
                System.err.println("❌ Employee not found for username: " + username);
                return ResponseEntity.notFound().build();
            }
            
            Long empId = employee.get().getEmpId();
            System.out.println("✅ Found employee ID: " + empId); // Debug log
            
            List<Attendance> attendance;
            
            if (month != null && year != null) {
                // Filter by month/year
                LocalDate startDate = LocalDate.of(year, month, 1);
                LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
                attendance = attendanceRepository.findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
                System.out.println("📅 Filtered by month: " + month + "/" + year + ", found: " + attendance.size() + " records");
            } else {
                // Get all attendance (current year)
                LocalDate startDate = LocalDate.of(LocalDate.now().getYear(), 1, 1);
                LocalDate endDate = LocalDate.of(LocalDate.now().getYear(), 12, 31);
                attendance = attendanceRepository.findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
                System.out.println("📅 Getting all records for year, found: " + attendance.size() + " records");
            }
            
            return ResponseEntity.ok(attendance);
        } catch (Exception e) {
            System.err.println("❌ Error fetching employee attendance: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * GET: Get current employee's today attendance
     * URL: /api/attendance/today
     */
    @GetMapping("/today")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<Attendance> getTodayAttendance() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            Optional<Employee> employee = employeeService.getEmployeeByUsername(username);
            if (employee.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Long empId = employee.get().getEmpId();
            LocalDate today = LocalDate.now();
            
            Optional<Attendance> todayAttendance = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today);
            
            return todayAttendance.map(ResponseEntity::ok)
                                 .orElse(ResponseEntity.noContent().build());
        } catch (Exception e) {
            System.err.println("Error fetching today's attendance: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/debug/user-info")
public ResponseEntity<?> getCurrentUserInfo() {
    try {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        System.out.println("🔍 DEBUG - User Info:");
        System.out.println("Name: " + authentication.getName());
        System.out.println("Authorities: " + authentication.getAuthorities());
        System.out.println("Principal: " + authentication.getPrincipal());
        
        return ResponseEntity.ok(Map.of(
            "name", authentication.getName(),
            "authorities", authentication.getAuthorities().toString(),
            "principal", authentication.getPrincipal().toString()
        ));
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error: " + e.getMessage());
    }
}

}
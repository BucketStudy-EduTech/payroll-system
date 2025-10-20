package com.payroll.Controller;


import com.payroll.DTO.CheckInOutRequest;
import com.payroll.Entity.Attendance;
import com.payroll.Entity.Employee;
import com.payroll.Service.AttendanceService;
import com.payroll.Service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private EmployeeService employeeService;


    /**
     * POST: Check-in time record kare.
     * URL: /api/attendance/check-in
     * Note: Iske liye hum sirf empId ko request body mein lenge.
     */
    @PostMapping("/check-in")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Attendance> checkIn(@RequestBody CheckInOutRequest request) {
        try {
            Attendance record = attendanceService.recordCheckIn(request.getEmpId());
            return new ResponseEntity<>(record, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            // Agar employee nahi mila ya already checked-in hai
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * POST: Check-out time record kare.
     * URL: /api/attendance/check-out
     */
    @PostMapping("/check-out")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Attendance> checkOut(@RequestBody CheckInOutRequest request) {
        try {
            Attendance record = attendanceService.recordCheckOut(request.getEmpId());
            return ResponseEntity.ok(record);
        } catch (RuntimeException e) {
            // Agar check-in record nahi mila ya already checked-out hai
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * GET: Admin ke liye employee ki attendance history dekhein (Admin access required).
     * URL: /api/admin/attendance/employee/{empId}
     * Note: Humne @RequestMapping ko /api/attendance se /api/admin/attendance/employee/{empId} mein badal diya hai.
     */
    // Is method ko Admin-specific path par map karein
    @GetMapping("/admin/employee/{empId}")
    @PreAuthorize("hasAuthority('ADMIN')")  //<-- Security ke baad isko uncomment karein
    public ResponseEntity<List<Attendance>> getEmployeeAttendanceHistory(@PathVariable Long empId) {
        // Sirf Employee existence check karne ke liye
        Optional<Employee> employee = employeeService.getEmployeeById(empId);
        if (employee.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // Mahine ke records fetch karne ke liye hum Service mein custom method bana sakte hain
        // Ya yahan hum pura saal ka data de rahe hain for simplicity (2025 ka data)
        List<Attendance> history = attendanceService.getAttendanceHistoryByEmployeeId(empId);

        if (history.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(history);
    }
}
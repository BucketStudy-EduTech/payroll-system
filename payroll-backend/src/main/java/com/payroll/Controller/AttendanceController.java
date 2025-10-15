package com.payroll.Controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.Entity.Attendance;
import com.payroll.Service.AttendanceService;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;
    
    //@Autowired
    //private AttendanceUploadService uploadService; // Inject new upload service

    // --- Admin Panel APIs (API 6) ---

    // POST /api/attendance/upload (Bulk CSV/JSON Upload)
    // Logic: Accepts a list of raw data maps (representing CSV rows) for processing.
    // NOTE: This assumes JSON input for simplicity, as file uploads (MultipartFile) are more complex.
    // @PostMapping("/upload")
    // public ResponseEntity<List<Attendance>> uploadAttendance(@RequestBody List<Map<String, String>> rawAttendanceData) {
        
    //     // Delegation to the new upload service
    //     List<Attendance> savedRecords = uploadService.processAndSaveBulkAttendance(rawAttendanceData);
        
    //     // Return 201 Created status
    //     return new ResponseEntity<>(savedRecords, HttpStatus.CREATED);
    // }

    // PUT /api/attendance/{id} (Update attendance manually)
//    @PutMapping("/{id}")
//    public ResponseEntity<Attendance> updateAttendance(
//            @PathVariable Long id,
//            @RequestBody Attendance updatedAttendance) {
//
//        Attendance existingRecord = attendanceService.findById(id);
//
//        existingRecord.setStatus(updatedAttendance.getStatus());
//        existingRecord.setAttendanceDate(updatedAttendance.getAttendanceDate());
//
//        Attendance savedRecord = attendanceService.saveAttendance(existingRecord);
//        return ResponseEntity.ok(savedRecord);
//    }
//
    // GET /api/attendance (View attendance summaries)
//    @GetMapping("/summary/{employeeId}")
//    public ResponseEntity<Map<String, Long>> getEmployeeMonthlySummary(
//            @PathVariable Long employeeId,
//            @RequestParam int year,
//            @RequestParam int month) {
//
//        Map<String, Long> summary = attendanceService.getMonthlyAttendanceSummary(employeeId, year, month);
//        return ResponseEntity.ok(summary);
//    }
    
    // --- Employee Panel API (API 3) ---

    // GET /api/attendance/me?month= (View monthly attendance breakdown)
   /* @GetMapping("/me")
    public ResponseEntity<Map<String, Long>> getMyMonthlyAttendance(
            @RequestParam int year, 
            @RequestParam int month,
            @RequestParam Long tempEmployeeId) { 
        
        Map<String, Long> summary = attendanceService.getMonthlyAttendanceSummary(tempEmployeeId, year, month);
        return ResponseEntity.ok(summary);
    }*/
}

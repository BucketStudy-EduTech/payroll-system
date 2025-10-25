package com.payroll.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.DTO.EmployeeAnalyticsDTO;
import com.payroll.Service.AnalyticsService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    /**
     * GET: Get comprehensive analytics for current employee
     * URL: /api/analytics/employee
     */
    @GetMapping("/employee")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<EmployeeAnalyticsDTO> getEmployeeAnalytics() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            EmployeeAnalyticsDTO analytics = analyticsService.getEmployeeAnalytics(username);
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            System.err.println("Error fetching employee analytics: " + e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET: Get monthly attendance trend for current employee
     * URL: /api/analytics/employee/attendance-trend
     */
    @GetMapping("/employee/attendance-trend")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<?> getAttendanceTrend() {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            return ResponseEntity.ok(analyticsService.getMonthlyAttendanceTrend(username));
        } catch (Exception e) {
            System.err.println("Error fetching attendance trend: " + e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
}
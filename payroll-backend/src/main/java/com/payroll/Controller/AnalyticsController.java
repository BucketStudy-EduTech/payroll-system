package com.payroll.Controller;

import com.payroll.DTO.MonthlySalarySummary;
import com.payroll.Service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/admin/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    /**
     * GET: Provides monthly salary aggregation data for charts.
     * URL: /api/admin/analytics/salary-summary?year=2025
     * Secured: Must be ADMIN.
     */
    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping("/salary-summary")
    public ResponseEntity<List<MonthlySalarySummary>> getSalarySummary(@RequestParam Year year) {

        List<MonthlySalarySummary> summary = analyticsService.getMonthlySalaryAnalytics(year);

        if (summary.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(summary);
    }
}
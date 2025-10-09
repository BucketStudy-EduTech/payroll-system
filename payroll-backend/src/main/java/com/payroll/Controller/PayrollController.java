package com.payroll.Controller;


import com.payroll.DTO.PayrollRequest;
import com.payroll.Entity.Payroll;
import com.payroll.Service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Month;
import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/admin/payroll")
public class PayrollController {

    @Autowired
    private PayrollService payrollService;

    /**
     * POST: Generate and Save Monthly Payroll
     * URL: /api/admin/payroll/generate
     * Secured: Must be ADMIN
     */
//    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping("/generate")
    public ResponseEntity<Payroll> generatePayroll(@RequestBody PayrollRequest payrollRequest) {
        try {
            // Calls the core calculation logic in the service layer
            Payroll newPayroll = payrollService.generateMonthlyPayroll(
                    payrollRequest.getEmpId(),
                    payrollRequest.getMonth(),
                    payrollRequest.getYear(),
                    payrollRequest.getAttendancePercentage()
            );

            // NOTE: Here you would also call the Payslip PDF Generation and Email Service

            return new ResponseEntity<>(newPayroll, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            // Catching exceptions like "Employee not found" or "Payroll already processed"
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    /**
     * GET: Get all payroll records (for Admin Dashboard view)
     * URL: /api/admin/payroll
     * Secured: Must be ADMIN
     */
//    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    public ResponseEntity<List<Payroll>> getAllPayrollRecords() {
        return ResponseEntity.ok(payrollService.findAll());
    }

    /**
     * GET: Get all payroll records for a specific employee
     * URL: /api/admin/payroll/employee/{empId}
     * Secured: Must be ADMIN
     */
//    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping("/employee/{empId}")
    public ResponseEntity<List<Payroll>> getPayrollByEmployeeId(@PathVariable Long empId) {
        List<Payroll> records = payrollService.getPayrollByEmployeeId(empId);
        if (records.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(records);
    }

    // NOTE: You can add PUT/DELETE methods for updating/deleting payroll records here.

    /**
     * PUT: Update an existing payroll record (for admin corrections)
     * URL: /api/admin/payroll/{payrollId}
     * Secured: Must be ADMIN
     */
/*//    @PreAuthorize("hasAuthority('ADMIN')")
    @PutMapping("/{payrollId}")
    public ResponseEntity<Payroll> updatePayroll(@PathVariable Long payrollId, @RequestBody Payroll payrollDetails) {
        return payrollService.getPayrollById(payrollId)
                .map(existingPayroll -> {
                    // Update allowed administrative correction fields here.
                    // IMPORTANT: You should NOT recalculate everything here.
                    existingPayroll.setBasicSalary(payrollDetails.getBasicSalary());
                    existingPayroll.setAllowances(payrollDetails.getAllowances());
                    existingPayroll.setDeductions(payrollDetails.getDeductions());
                    existingPayroll.setTaxAmount(payrollDetails.getTaxAmount());
                    existingPayroll.setNetSalary(payrollDetails.getNetSalary());

                    Payroll updatedPayroll = payrollService.updatePayroll(existingPayroll);
                    return ResponseEntity.ok(updatedPayroll);
                })
                .orElse(ResponseEntity.notFound().build());
    }*/

}
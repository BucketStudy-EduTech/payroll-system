package com.payroll.Controller;

import java.security.Principal;
import java.time.Month;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.Entity.Employee;
import com.payroll.Entity.Payroll;
import com.payroll.Service.HtmlToPdfPayslipService;
import com.payroll.Service.PayrollService;
import com.payroll.Service.UserService;

@RestController
@RequestMapping("/api/employee/payroll")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeePayrollController {

    @Autowired
    private PayrollService payrollService;

    @Autowired
    private UserService userService;

    @Autowired
    private HtmlToPdfPayslipService payslipService;

    /**
     * GET: Get employee's payroll history
     * URL: /api/employee/payroll/history
     * Secured: EMPLOYEE
     */
    @GetMapping("/history")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<List<Payroll>> getMyPayrollHistory(Principal principal) {
        try {
            String username = principal.getName();
            Employee employee = userService.getEmployeeByUsername(username);
            Long empId = employee.getEmpId();

            List<Payroll> records = payrollService.getPayrollByEmployeeId(empId);
            return ResponseEntity.ok(records);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * GET: Get specific payroll record
     * URL: /api/employee/payroll/{payrollId}
     * Secured: EMPLOYEE (only their own)
     */
    @GetMapping("/{payrollId}")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<Payroll> getMyPayrollById(@PathVariable Long payrollId, Principal principal) {
        try {
            String username = principal.getName();
            Employee employee = userService.getEmployeeByUsername(username);
            
            Payroll payroll = payrollService.findPayrollById(payrollId);
            
            // Verify the payroll belongs to the current employee
            if (!payroll.getEmployee().getEmpId().equals(employee.getEmpId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            return ResponseEntity.ok(payroll);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET: Get payroll by month and year
     * URL: /api/employee/payroll/monthly
     * Secured: EMPLOYEE
     */
    @GetMapping("/monthly")
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<Payroll> getMyPayrollByMonth(
            Principal principal,
            @RequestParam Month month,
            @RequestParam Integer year) {
        try {
            String username = principal.getName();
            Employee employee = userService.getEmployeeByUsername(username);
            Long empId = employee.getEmpId();

            // Check if payroll exists for this month/year
            List<Payroll> payrollRecords = payrollService.getPayrollByEmployeeId(empId);
            Payroll monthlyPayroll = payrollRecords.stream()
                    .filter(p -> p.getMonth() == month && p.getYear().getValue() == year)
                    .findFirst()
                    .orElse(null);

            if (monthlyPayroll == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(monthlyPayroll);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }
}
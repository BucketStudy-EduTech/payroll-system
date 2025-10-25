package com.payroll.Controller;

import java.security.Principal;
import java.time.Month;
import java.time.Year;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.DTO.PayrollRequest;
import com.payroll.Entity.Employee;
import com.payroll.Entity.Payroll;
import com.payroll.Service.HtmlToPdfPayslipService;
import com.payroll.Service.PayrollService;
import com.payroll.Service.PayslipService;
import com.payroll.Service.UserService;

@RestController
@RequestMapping("/api/admin/payroll")
@CrossOrigin(origins = "http://localhost:5173")
public class PayrollController {

    @Autowired
    private PayrollService payrollService;

    @Autowired
    private UserService userService;

   @Autowired
private HtmlToPdfPayslipService payslipService; // Use this instead of PayslipService

    /**
     * POST: Generate and Save Monthly Payroll
     * URL: /api/admin/payroll/generate
     * Secured: Must be ADMIN
     */
    @PostMapping("/generate")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Payroll> generatePayroll(@RequestBody PayrollRequest payrollRequest) {
        try {
            Payroll newPayroll = payrollService.generateMonthlyPayroll(
                    payrollRequest.getEmpId(),
                    payrollRequest.getMonth(),
                    payrollRequest.getYear()
            );
            return new ResponseEntity<>(newPayroll, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * GET: Get all payroll records (for Admin Dashboard view)
     * URL: /api/admin/payroll
     * Secured: Must be ADMIN
     */
    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<List<Payroll>> getAllPayrollRecords() {
        return ResponseEntity.ok(payrollService.findAll());
    }

    /**
     * GET: Get all payroll records for a specific employee
     * URL: /api/admin/payroll/employee/{empId}
     * Secured: Must be ADMIN
     */
    @GetMapping("/employee/{empId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<List<Payroll>> getPayrollByEmployeeId(@PathVariable Long empId) {
        List<Payroll> records = payrollService.getPayrollByEmployeeId(empId);
        if (records.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(records);
    }

    /**
     * GET: Get specific payroll record by ID
     * URL: /api/admin/payroll/{payrollId}
     * Secured: Must be ADMIN
     */
    @GetMapping("/{payrollId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Payroll> getPayrollById(@PathVariable Long payrollId) {
        try {
            Payroll payroll = payrollService.findPayrollById(payrollId);
            return ResponseEntity.ok(payroll);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * PUT: Update payroll record
     * URL: /api/admin/payroll/{payrollId}
     * Secured: Must be ADMIN
     */
    @PutMapping("/{payrollId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Payroll> updatePayroll(@PathVariable Long payrollId, @RequestBody Payroll payrollDetails) {
        try {
            // First get the existing payroll
            Payroll existingPayroll = payrollService.findPayrollById(payrollId);
            
            // Update fields that are allowed to be modified
            existingPayroll.setBasicSalary(payrollDetails.getBasicSalary());
            existingPayroll.setAllowances(payrollDetails.getAllowances());
            existingPayroll.setDeductions(payrollDetails.getDeductions());
            existingPayroll.setTaxAmount(payrollDetails.getTaxAmount());
            existingPayroll.setNetSalary(payrollDetails.getNetSalary());
            existingPayroll.setAttendancePercentage(payrollDetails.getAttendancePercentage());
            
            Payroll updatedPayroll = payrollService.save(existingPayroll);
            return ResponseEntity.ok(updatedPayroll);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE: Delete payroll record
     * URL: /api/admin/payroll/{payrollId}
     * Secured: Must be ADMIN
     */
    @DeleteMapping("/{payrollId}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Void> deletePayroll(@PathVariable Long payrollId) {
        try {
            payrollService.deletePayroll(payrollId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET: Employee self-service payslip
     * URL: /api/admin/payroll/employee/payslip/self
     * Secured: ADMIN or EMPLOYEE
     */
    @GetMapping("/employee/payslip/self")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Payroll> getMyPayslip(
            Principal principal,
            @RequestParam String month,
            @RequestParam Integer year
    ) {
        try {
            String username = principal.getName();
            Employee employee = userService.getEmployeeByUsername(username);
            Long empId = employee.getEmpId();

            // Convert string month to Month enum
            Month monthEnum = Month.valueOf(month.toUpperCase());
            Year yearObj = Year.of(year);

            Payroll payrollRecord = payrollService.generateMonthlyPayroll(empId, monthEnum, yearObj);
            return ResponseEntity.ok(payrollRecord);

        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    /**
     * GET: Download payslip PDF
     * URL: /api/admin/payroll/{payrollId}/payslip
     * Secured: ADMIN or EMPLOYEE
     */
    @GetMapping("/{payrollId}/payslip")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Resource> downloadPayslip(@PathVariable Long payrollId, Principal principal) {
        try {
            // Get the payroll record first
            Payroll payroll = payrollService.findPayrollById(payrollId);
            
            // Verify access rights
            if (principal != null) {
                String username = principal.getName();
                Employee employee = userService.getEmployeeByUsername(username);
                
                // Check if employee is accessing their own payslip or is admin
                boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ADMIN"));
                
                System.out.println("User: " + username + ", Is Admin: " + isAdmin);
                System.out.println("Requested payroll employee ID: " + payroll.getEmployee().getEmpId());
                System.out.println("Current user employee ID: " + employee.getEmpId());
                
                if (!isAdmin && !payroll.getEmployee().getEmpId().equals(employee.getEmpId())) {
                    System.out.println("Access denied: Employee trying to access another employee's payslip");
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
                }
            }
            
            // Generate and return PDF
            String filename = payslipService.createPayslip(payroll);
            Resource resource = payslipService.loadPayslipAsResource(filename);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                           "attachment; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
                    
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
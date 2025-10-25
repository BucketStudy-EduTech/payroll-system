package com.payroll.Controller;

import java.security.Principal;
import java.time.Month;
import java.time.Year;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.core.io.Resource;
// import org.springframework.http.HttpHeaders;
// import org.springframework.http.HttpStatus;
// import org.springframework.http.MediaType;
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
import com.payroll.Service.PayslipService;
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
private HtmlToPdfPayslipService payslipService; // Use this instead of PayslipService

    // OR if using HTML to PDF:
@Autowired
private HtmlToPdfPayslipService htmlToPdfPayslipService;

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

//     @GetMapping("/{payrollId}/download")
// @PreAuthorize("hasAuthority('EMPLOYEE')")
// public ResponseEntity<Resource> downloadMyPayslip(@PathVariable Long payrollId, Principal principal) {
//     try {
//         String username = principal.getName();
//         System.out.println("Download request from user: " + username);
        
//         Employee employee = userService.getEmployeeByUsername(username);
//         System.out.println("Current employee ID: " + employee.getEmpId());
        
//         // Get the payroll record
//         Payroll payroll = payrollService.findPayrollById(payrollId);
//         System.out.println("Requested payroll ID: " + payrollId);
//         System.out.println("Payroll employee ID: " + payroll.getEmployee().getEmpId());
        
//         // Verify the payslip belongs to the current employee
//         if (!payroll.getEmployee().getEmpId().equals(employee.getEmpId())) {
//             System.out.println("ACCESS DENIED: Employee " + employee.getEmpId() + 
//                              " trying to access payroll " + payrollId + 
//                              " which belongs to employee " + payroll.getEmployee().getEmpId());
//             return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
//         }
        
//         System.out.println("Access granted, generating PDF...");
        
//         // Generate PDF payslip directly (no file storage)
//         Resource resource = payslipService.generatePayslipPdf(payroll);
        
//         // Create filename
//         String filename = "payslip_EMP" + employee.getEmpId() + "_" + 
//                          payroll.getMonth() + "_" + payroll.getYear().getValue() + ".pdf";
        
//         // Return the PDF file
//         return ResponseEntity.ok()
//                 .contentType(MediaType.APPLICATION_PDF)
//                 .header(HttpHeaders.CONTENT_DISPOSITION, 
//                        "attachment; filename=\"" + filename + "\"")
//                 .body(resource);
                    
//     } catch (Exception e) {
//         System.out.println("Error in downloadMyPayslip: " + e.getMessage());
//         e.printStackTrace();
//         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//     }
// }
   
}
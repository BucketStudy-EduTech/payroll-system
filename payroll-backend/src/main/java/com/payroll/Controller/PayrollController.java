package com.payroll.Controller;


import com.payroll.DTO.PayrollRequest;
import com.payroll.Entity.Payroll;
import com.payroll.Service.PayrollService;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.time.Month;
import java.time.Year;
import java.util.List;

@RestController
@RequestMapping("/api/admin/payroll")
public class PayrollController {

    @Autowired
    private PayrollService payrollService;



    /**
     * GET: Calculate/Generate Payslip on-the-fly and stream the PDF directly.
     * This method replaces both the disk-storage POST /generate and the GET /download/{filename}
     * URL: /api/admin/payroll/payslip?empId=1&month=OCTOBER&year=2025
     */
  /*  @GetMapping("/payslip")
    public ResponseEntity<byte[]> streamPayslip(
            @RequestParam Long empId,
            @RequestParam Month month,
            @RequestParam Year year,
            @RequestParam(defaultValue = "1.0") Double attendancePercentage
    ) {
        try {
            // 1. Calculate and save the payroll record (if it doesn't exist)
            // NOTE: We need to slightly adjust the service to handle whether to re-generate or just fetch the existing calculation
            Payroll payrollRecord = payrollService.generateMonthlyPayroll(
                    empId, month, year, attendancePercentage
            );

            // 2. Generate PDF bytes from the calculated record (in memory)
            byte[] pdfBytes = payslipService.generatePayslipPdfBytes(payrollRecord);

            // 3. Set headers for streaming the file back
            String filename = payrollRecord.getEmployee().getEmpId() + "_" + month.toString() + "_" + year.getValue() + ".pdf";

            return ResponseEntity.ok()
                    // Set Content-Disposition to force download with a filename
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    // Set Content-Type to application/pdf
                    .contentType(MediaType.APPLICATION_PDF)
                    // The body is the PDF byte array
                    .body(pdfBytes);

        } catch (RuntimeException | IOException e) {
            // Handle errors like Employee not found, calculation failure, or I/O failure
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }



*/





    /**
     * POST: Generate and Save Monthly Payroll
     * URL: /api/admin/payroll/generate
     * Secured: Must be ADMIN
     */
//    @PreAuthorize("hasAuthority('ADMIN')")
    //this one will return the json object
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


    //this one will return the pdf object as a payslip
   /* @PostMapping("/generate")
// ...
    public ResponseEntity<Payroll> generatePayroll(@RequestBody PayrollRequest payrollRequest) {
        try {
            Payroll newPayroll = payrollService.generateMonthlyPayroll(
                    // ... parameters ...
                    payrollRequest.getEmpId(),
                    payrollRequest.getMonth(),
                    payrollRequest.getYear(),
                    payrollRequest.getAttendancePercentage()
            );

            // 💡 NEW STEP: Generate PDF after calculation
            String filename = payslipService.createPayslip(newPayroll);

            // IMPORTANT: Update the PDF link in the payroll record and save it to the DB
            newPayroll.setPdfLink(filename);
            payrollService.save(newPayroll); // Use the simple save method to update the link

            return new ResponseEntity<>(newPayroll, HttpStatus.CREATED);
        } catch (RuntimeException | FileNotFoundException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }*/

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

    /**
     * GET: Serves the PDF payslip for download/view
     * URL: /api/payslip/download/{filename}
     * Secured: Needs authentication later, but accessible for testing now.
     */
    /*@GetMapping("/download/{filename}")
    public ResponseEntity<Resource> downloadPayslip(@PathVariable String filename, HttpServletRequest request) {
        try {
            Resource resource = payslipService.loadPayslipAsResource(filename);

            // Determine content type
            String contentType = request.getServletContext().getMimeType(resource.getFile().getAbsolutePath());
            if (contentType == null) {
                contentType = "application/pdf";
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (RuntimeException |
                 IOException e) {
            return ResponseEntity.notFound().build();
        }
    }
*/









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
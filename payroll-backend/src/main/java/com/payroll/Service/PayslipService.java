package com.payroll.Service;

import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.payroll.Entity.Payroll;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;

import java.io.FileNotFoundException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

@Service
public class PayslipService {

    private final Path fileStorageLocation;

    // Use default directory instead of property injection
    public PayslipService() {
        // Default upload directory in project root
        this.fileStorageLocation = Paths.get("uploads/payslips").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
            System.out.println("Payslip storage directory created: " + this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create payslip storage directory.", ex);
        }
    }

    public String createPayslip(Payroll payroll) throws FileNotFoundException {
        // Filename format: EMPID_MONTH_YEAR.pdf
        String monthYear = payroll.getMonth().toString() + "_" + payroll.getYear().getValue();
        String filename = payroll.getEmployee().getEmpId() + "_" + monthYear + ".pdf";
        Path targetPath = this.fileStorageLocation.resolve(filename);

        PdfWriter writer = new PdfWriter(targetPath.toString());
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Company Header
        document.add(new Paragraph("COMAGO TECHNOLOGIES")
                .setTextAlignment(TextAlignment.CENTER)
                .setBold()
                .setFontSize(18));
        
        document.add(new Paragraph("Monthly Payslip Statement")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(12));
        
        document.add(new Paragraph(" ")); // Spacing

        // Employee Details Table
        float[] columnWidths = {1, 2, 1, 2};
        Table detailsTable = new Table(UnitValue.createPercentArray(columnWidths));
        
        detailsTable.addCell("Employee Name:");
        detailsTable.addCell(payroll.getEmployee().getEmpFullname());
        detailsTable.addCell("Employee ID:");
        detailsTable.addCell("EMP" + String.format("%03d", payroll.getEmployee().getEmpId()));
        
        detailsTable.addCell("Department:");
        detailsTable.addCell(payroll.getEmployee().getEmpDepartment());
        detailsTable.addCell("Position:");
        detailsTable.addCell(payroll.getEmployee().getEmpPosition() != null ? 
                           payroll.getEmployee().getEmpPosition() : "N/A");
        
        detailsTable.addCell("Pay Period:");
        detailsTable.addCell(payroll.getMonth() + " " + payroll.getYear().getValue());
        detailsTable.addCell("Annual CTC:");
        detailsTable.addCell("₹" + payroll.getEmployee().getEmpCtc().toString());
        
        detailsTable.addCell("Attendance:");
        detailsTable.addCell(String.format("%.1f%%", payroll.getAttendancePercentage()));
        detailsTable.addCell("Payment Date:");
        detailsTable.addCell(java.time.LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy")));
        
        document.add(detailsTable);
        document.add(new Paragraph(" "));

        // Salary Breakdown
        document.add(new Paragraph("Salary Breakdown")
                .setBold()
                .setFontSize(14));
        
        float[] salaryColumnWidths = {3, 1};
        Table salaryTable = new Table(UnitValue.createPercentArray(salaryColumnWidths));
        
        // Earnings
        salaryTable.addCell("Basic Salary:").setBold();
        salaryTable.addCell("₹" + payroll.getBasicSalary().toString());
        
        salaryTable.addCell("Allowances:").setBold();
        salaryTable.addCell("₹" + payroll.getAllowances().toString());
        
        salaryTable.addCell(" "); // Empty cell
        salaryTable.addCell(" "); // Empty cell
        
        salaryTable.addCell("Total Earnings:").setBold();
        salaryTable.addCell("₹" + payroll.getBasicSalary().add(payroll.getAllowances()).toString());
        
        // Deductions
        salaryTable.addCell("Tax Deductions:").setBold();
        salaryTable.addCell("₹" + payroll.getTaxAmount().toString());
        
        salaryTable.addCell("Other Deductions:").setBold();
        salaryTable.addCell("₹" + payroll.getDeductions().toString());
        
        salaryTable.addCell(" "); // Empty cell
        salaryTable.addCell(" "); // Empty cell
        
        salaryTable.addCell("Total Deductions:").setBold();
        salaryTable.addCell("₹" + payroll.getDeductions().add(payroll.getTaxAmount()).toString());
        
        document.add(salaryTable);
        document.add(new Paragraph(" "));

        // Net Salary
        document.add(new Paragraph("Net Salary Payable: ₹" + payroll.getNetSalary().toString())
                .setBold()
                .setFontSize(16)
                .setTextAlignment(TextAlignment.CENTER)
                .setBackgroundColor(com.itextpdf.kernel.colors.ColorConstants.LIGHT_GRAY)
                .setPadding(10));

        // Footer
        document.add(new Paragraph(" "));
        document.add(new Paragraph("This is a computer-generated document. No signature required.")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10));
        
        document.add(new Paragraph("Generated on: " + java.time.LocalDateTime.now().format(
                DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")))
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10));

        document.close();

        // Update the pdfLink in the Payroll record
        payroll.setPdfLink(filename);
        // Note: You would save the updated payroll entity back to the DB here

        return filename;
    }

    public Resource loadPayslipAsResource(String filename) throws MalformedURLException {
        try {
            Path filePath = this.fileStorageLocation.resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new RuntimeException("Payslip not found: " + filename);
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("Error loading payslip: " + filename, e);
        }
    }
}
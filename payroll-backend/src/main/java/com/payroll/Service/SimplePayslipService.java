package com.payroll.Service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;

import com.payroll.Entity.Payroll;

@Service
public class SimplePayslipService {

    private final Path fileStorageLocation;

    public SimplePayslipService() {
        this.fileStorageLocation = Paths.get("uploads/payslips").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
            System.out.println("Payslip storage directory created: " + this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create payslip storage directory.", ex);
        }
    }

    public String createPayslip(Payroll payroll) throws IOException {
        // Filename format: EMPID_MONTH_YEAR.pdf
        String monthYear = payroll.getMonth().toString() + "_" + payroll.getYear().getValue();
        String filename = payroll.getEmployee().getEmpId() + "_" + monthYear + ".pdf";
        Path targetPath = this.fileStorageLocation.resolve(filename);

        try (FileOutputStream fos = new FileOutputStream(targetPath.toFile())) {
            // Create a simple text-based PDF content
            String pdfContent = generatePayslipContent(payroll);
            fos.write(pdfContent.getBytes());
        }

        // Update the pdfLink in the Payroll record
        payroll.setPdfLink(filename);
        
        return filename;
    }

    private String generatePayslipContent(Payroll payroll) {
        StringBuilder content = new StringBuilder();
        
        content.append("%PDF-1.4\n");
        content.append("1 0 obj\n");
        content.append("<<\n");
        content.append("/Type /Catalog\n");
        content.append("/Pages 2 0 R\n");
        content.append(">>\n");
        content.append("endobj\n");
        
        content.append("2 0 obj\n");
        content.append("<<\n");
        content.append("/Type /Pages\n");
        content.append("/Kids [3 0 R]\n");
        content.append("/Count 1\n");
        content.append(">>\n");
        content.append("endobj\n");
        
        content.append("3 0 obj\n");
        content.append("<<\n");
        content.append("/Type /Page\n");
        content.append("/Parent 2 0 R\n");
        content.append("/MediaBox [0 0 612 792]\n");
        content.append("/Contents 4 0 R\n");
        content.append("/Resources <<\n");
        content.append("/Font <<\n");
        content.append("/F1 5 0 R\n");
        content.append(">>\n");
        content.append(">>\n");
        content.append(">>\n");
        content.append("endobj\n");
        
        content.append("4 0 obj\n");
        content.append("<<\n");
        content.append("/Length 1000\n");
        content.append(">>\n");
        content.append("stream\n");
        content.append("BT\n");
        content.append("/F1 12 Tf\n");
        content.append("50 750 Td\n");
        content.append("(COMAGO TECHNOLOGIES) Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Monthly Payslip Statement) Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Employee: " + payroll.getEmployee().getEmpFullname() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Employee ID: EMP" + String.format("%03d", payroll.getEmployee().getEmpId()) + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Department: " + payroll.getEmployee().getEmpDepartment() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Position: " + (payroll.getEmployee().getEmpPosition() != null ? payroll.getEmployee().getEmpPosition() : "N/A") + ") Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Pay Period: " + payroll.getMonth() + " " + payroll.getYear().getValue() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Attendance: " + String.format("%.1f%%", payroll.getAttendancePercentage()) + ") Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Basic Salary: ₹" + payroll.getBasicSalary() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Allowances: ₹" + payroll.getAllowances() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Tax Deductions: ₹" + payroll.getTaxAmount() + ") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Other Deductions: ₹" + payroll.getDeductions() + ") Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Net Salary: ₹" + payroll.getNetSalary() + ") Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Generated on: " + java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")) + ") Tj\n");
        content.append("ET\n");
        content.append("endstream\n");
        content.append("endobj\n");
        
        content.append("5 0 obj\n");
        content.append("<<\n");
        content.append("/Type /Font\n");
        content.append("/Subtype /Type1\n");
        content.append("/BaseFont /Helvetica\n");
        content.append(">>\n");
        content.append("endobj\n");
        
        content.append("xref\n");
        content.append("0 6\n");
        content.append("0000000000 65535 f \n");
        content.append("0000000010 00000 n \n");
        content.append("0000000079 00000 n \n");
        content.append("0000000178 00000 n \n");
        content.append("0000000307 00000 n \n");
        content.append("0000001477 00000 n \n");
        content.append("trailer\n");
        content.append("<<\n");
        content.append("/Size 6\n");
        content.append("/Root 1 0 R\n");
        content.append(">>\n");
        content.append("startxref\n");
        content.append("1576\n");
        content.append("%%EOF\n");
        
        return content.toString();
    }

    public Resource loadPayslipAsResource(String filename) throws IOException {
        try {
            Path filePath = this.fileStorageLocation.resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new RuntimeException("Payslip not found: " + filename);
            }
        } catch (IOException e) {
            throw new RuntimeException("Error loading payslip: " + filename, e);
        }
    }
}
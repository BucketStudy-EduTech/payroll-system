package com.payroll.Service;

import com.payroll.Entity.Payroll;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

@Service
public class SimplePdfPayslipService {

    private final Path fileStorageLocation;

    public SimplePdfPayslipService() {
        this.fileStorageLocation = Paths.get("uploads/payslips").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
            System.out.println("Payslip PDF storage directory: " + this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create payslip storage directory.", ex);
        }
    }

    public String createPayslip(Payroll payroll) throws IOException {
        String monthYear = payroll.getMonth().toString() + "_" + payroll.getYear().getValue();
        String filename = "payslip_EMP" + payroll.getEmployee().getEmpId() + "_" + monthYear + ".pdf";
        Path targetPath = this.fileStorageLocation.resolve(filename);

        // Create a simple text-based PDF
        createSimplePdf(payroll, targetPath);

        payroll.setPdfLink(filename);
        return filename;
    }

    private void createSimplePdf(Payroll payroll, Path targetPath) throws IOException {
        try (FileOutputStream fos = new FileOutputStream(targetPath.toFile())) {
            // Simple PDF header
            String pdfContent = createPdfContent(payroll);
            fos.write(pdfContent.getBytes());
        }
    }

    private String createPdfContent(Payroll payroll) {
        StringBuilder content = new StringBuilder();
        
        // PDF Header
        content.append("%PDF-1.4\n");
        content.append("1 0 obj\n");
        content.append("<< /Type /Catalog /Pages 2 0 R >>\n");
        content.append("endobj\n");
        
        // Pages object
        content.append("2 0 obj\n");
        content.append("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n");
        content.append("endobj\n");
        
        // Page object
        content.append("3 0 obj\n");
        content.append("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\n");
        content.append("endobj\n");
        
        // Content stream
        content.append("4 0 obj\n");
        content.append("<< /Length 1000 >>\n");
        content.append("stream\n");
        content.append("BT\n");
        content.append("/F1 18 Tf\n");
        content.append("50 750 Td\n");
        content.append("(COMAGO TECHNOLOGIES) Tj\n");
        content.append("0 -30 Td\n");
        content.append("/F1 12 Tf\n");
        content.append("(Monthly Payslip Statement) Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Employee: ").append(payroll.getEmployee().getEmpFullname()).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Employee ID: EMP").append(String.format("%03d", payroll.getEmployee().getEmpId())).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Department: ").append(payroll.getEmployee().getEmpDepartment()).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Pay Period: ").append(payroll.getMonth()).append(" ").append(payroll.getYear().getValue()).append(") Tj\n");
        content.append("0 -40 Td\n");
        content.append("(Basic Salary: ₹").append(payroll.getBasicSalary()).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Allowances: ₹").append(payroll.getAllowances()).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Tax: ₹").append(payroll.getTaxAmount()).append(") Tj\n");
        content.append("0 -20 Td\n");
        content.append("(Deductions: ₹").append(payroll.getDeductions()).append(") Tj\n");
        content.append("0 -40 Td\n");
        content.append("/F1 16 Tf\n");
        content.append("(Net Salary: ₹").append(payroll.getNetSalary()).append(") Tj\n");
        content.append("0 -40 Td\n");
        content.append("/F1 10 Tf\n");
        content.append("(Generated on: ").append(java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm"))).append(") Tj\n");
        content.append("ET\n");
        content.append("endstream\n");
        content.append("endobj\n");
        
        // Font object
        content.append("5 0 obj\n");
        content.append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\n");
        content.append("endobj\n");
        
        // Cross-reference table
        content.append("xref\n");
        content.append("0 6\n");
        content.append("0000000000 65535 f \n");
        content.append("0000000010 00000 n \n");
        content.append("0000000079 00000 n \n");
        content.append("0000000178 00000 n \n");
        content.append("0000000307 00000 n \n");
        content.append("0000001477 00000 n \n");
        
        // Trailer
        content.append("trailer\n");
        content.append("<< /Size 6 /Root 1 0 R >>\n");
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
                throw new RuntimeException("Payslip file not found: " + filename);
            }
        } catch (IOException e) {
            throw new RuntimeException("Error loading payslip file: " + filename, e);
        }
    }
}
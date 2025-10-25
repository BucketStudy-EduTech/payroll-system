package com.payroll.Service;

import com.payroll.Entity.Payroll;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.xhtmlrenderer.pdf.ITextRenderer;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

@Service
public class HtmlToPdfPayslipService {

    private final Path fileStorageLocation;

    public HtmlToPdfPayslipService() {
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

        String htmlContent = generateSimpleHtmlContent(payroll);
        
        try (FileOutputStream fos = new FileOutputStream(targetPath.toFile())) {
            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(htmlContent);
            renderer.layout();
            renderer.createPDF(fos);
        } catch (Exception e) {
            throw new IOException("Failed to generate PDF: " + e.getMessage(), e);
        }

        payroll.setPdfLink(filename);
        return filename;
    }

    private String generateSimpleHtmlContent(Payroll payroll) {
        return "<!DOCTYPE html>" +
               "<html>" +
               "<head>" +
               "<meta charset=\"UTF-8\">" +
               "<title>Payslip</title>" +
               "<style>" +
               "body { font-family: Arial, sans-serif; margin: 20px; }" +
               ".header { text-align: center; margin-bottom: 30px; }" +
               ".company { font-size: 24px; font-weight: bold; color: #2c3e50; }" +
               ".section { margin-bottom: 20px; }" +
               "table { width: 100%; border-collapse: collapse; }" +
               "th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }" +
               "th { background-color: #f2f2f2; }" +
               ".net-salary { background-color: #3498db; color: white; padding: 15px; text-align: center; margin-top: 20px; }" +
               "</style>" +
               "</head>" +
               "<body>" +
               "<div class=\"header\">" +
               "<div class=\"company\">COMAGO TECHNOLOGIES</div>" +
               "<div>Monthly Payslip Statement</div>" +
               "</div>" +
               
               "<div class=\"section\">" +
               "<h3>Employee Information</h3>" +
               "<table>" +
               "<tr><td><strong>Employee Name:</strong></td><td>" + payroll.getEmployee().getEmpFullname() + "</td></tr>" +
               "<tr><td><strong>Employee ID:</strong></td><td>EMP" + String.format("%03d", payroll.getEmployee().getEmpId()) + "</td></tr>" +
               "<tr><td><strong>Department:</strong></td><td>" + payroll.getEmployee().getEmpDepartment() + "</td></tr>" +
               "<tr><td><strong>Pay Period:</strong></td><td>" + payroll.getMonth() + " " + payroll.getYear().getValue() + "</td></tr>" +
               "</table>" +
               "</div>" +
               
               "<div class=\"section\">" +
               "<h3>Salary Breakdown</h3>" +
               "<table>" +
               "<tr><th>Earnings</th><th>Amount</th></tr>" +
               "<tr><td>Basic Salary</td><td>₹" + payroll.getBasicSalary() + "</td></tr>" +
               "<tr><td>Allowances</td><td>₹" + payroll.getAllowances() + "</td></tr>" +
               "<tr><td><strong>Total Earnings</strong></td><td><strong>₹" + payroll.getBasicSalary().add(payroll.getAllowances()) + "</strong></td></tr>" +
               "</table>" +
               "<br>" +
               "<table>" +
               "<tr><th>Deductions</th><th>Amount</th></tr>" +
               "<tr><td>Tax Deductions</td><td>₹" + payroll.getTaxAmount() + "</td></tr>" +
               "<tr><td>Other Deductions</td><td>₹" + payroll.getDeductions() + "</td></tr>" +
               "<tr><td><strong>Total Deductions</strong></td><td><strong>₹" + payroll.getDeductions().add(payroll.getTaxAmount()) + "</strong></td></tr>" +
               "</table>" +
               "</div>" +
               
               "<div class=\"net-salary\">" +
               "<h2>Net Salary Payable: ₹" + payroll.getNetSalary() + "</h2>" +
               "</div>" +
               
               "<div style=\"text-align: center; margin-top: 30px; color: #7f8c8d; font-size: 12px;\">" +
               "<p>Generated on: " + java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")) + "</p>" +
               "<p>This is a computer-generated document</p>" +
               "</div>" +
               "</body>" +
               "</html>";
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
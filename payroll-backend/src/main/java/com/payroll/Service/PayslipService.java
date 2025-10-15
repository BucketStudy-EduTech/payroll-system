/*
package com.payroll.Service;





import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;

import com.payroll.Entity.Payroll;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

@Service
public class PayslipService {

    private final Path fileStorageLocation;

    // Inject the storage path defined earlier
    public PayslipService(@Value("${file.upload-dir}") String uploadDir) {
        // We will store payslips in a subdirectory of the main upload folder
        this.fileStorageLocation = Paths.get(uploadDir, "payslips").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create payslip storage directory.", ex);
        }
    }


*/
/**
     * Generates a PDF payslip for a given Payroll record, saves it, and returns the filename.
     *//*
*/
/*

    public String createPayslip(Payroll payroll) throws FileNotFoundException {
        // Filename format: EMPID_MONTH_YEAR.pdf
        String monthYear = payroll.getMonth().toString() + "_" + payroll.getYear().getValue();
        String filename = payroll.getEmployee().getEmpId() + "_" + monthYear + ".pdf";
        Path targetPath = this.fileStorageLocation.resolve(filename);

        PdfWriter writer = new PdfWriter(targetPath.toString());
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // --- PDF CONTENT GENERATION (Simple Example) ---
        document.add(new Paragraph("COMPANY PAYROLL SLIP"));
        document.add(new Paragraph("--------------------------------------------------"));
        document.add(new Paragraph("Employee: " + payroll.getEmployee().getEmpFullname()));
        document.add(new Paragraph("Month/Year: " + monthYear));
        document.add(new Paragraph("CTC: " + payroll.getEmployee().getEmpCtc().toString()));
        document.add(new Paragraph("--------------------------------------------------"));
        document.add(new Paragraph("Net Salary Paid: " + payroll.getNetSalary().toString()));

        // FUTURE ENHANCEMENT: Add Watermark and Digital Signature here (Phase 3)

        document.close();

        // Update the pdfLink in the Payroll record and save it (optional, but good practice)
        payroll.setPdfLink(filename);
        // NOTE: You would save the updated payroll entity back to the DB here.

        return filename;
    }

    *//*

*/
/**
     * Loads the PDF file as a Resource for serving/downloading.
     *//*
*/
/*

    public Resource loadPayslipAsResource(String filename) throws MalformedURLException {
        Path filePath = this.fileStorageLocation.resolve(filename).normalize();
        Resource resource = new UrlResource(filePath.toUri());

        if (resource.exists() && resource.isReadable()) {
            return resource;
        } else {
            throw new RuntimeException("Payslip not found: " + filename);
        }
    }
}

*/

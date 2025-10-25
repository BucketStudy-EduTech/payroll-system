package com.payroll.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.time.Year;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.payroll.Entity.Attendance;
import com.payroll.Entity.AttendanceStatus;
import com.payroll.Entity.Employee;
import com.payroll.Entity.Payroll;
import com.payroll.Repository.AttendanceRepository;
import com.payroll.Repository.EmployeeRepository;
import com.payroll.Repository.PayrollRepository;

@Service
public class PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    // Define Constants
    private static final BigDecimal MONTHS_PER_YEAR = new BigDecimal(12);
    private static final BigDecimal TAX_RATE_PERCENT = new BigDecimal("0.10"); // 10% Flat Tax
    private static final BigDecimal BASIC_PERCENTAGE = new BigDecimal("0.50"); // 50% Basic
    private static final BigDecimal HRA_PERCENTAGE = new BigDecimal("0.25"); // 25% HRA
    private static final BigDecimal OTHER_ALLOWANCES_PERCENTAGE = new BigDecimal("0.25"); // 25% Other Allowances
    private static final BigDecimal STANDARD_DEDUCTIONS = new BigDecimal("2000.00"); // Standard deductions

    // ADD THIS METHOD - Calculate attendance percentage
    // In PayrollService.java - Update the calculateAttendancePercentage method

public Double calculateAttendancePercentage(Long empId, Month month, Year year) {
    LocalDate startDate = LocalDate.of(year.getValue(), month.getValue(), 1);
    LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
    
    List<Attendance> monthlyAttendance = attendanceRepository
            .findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
    
    if (monthlyAttendance.isEmpty()) {
        return 100.0; // Default to 100% if no attendance records
    }
    
    // Calculate total working days (excluding weekends - Saturday and Sunday)
    long totalWorkingDays = 0;
    LocalDate currentDate = startDate;
    while (!currentDate.isAfter(endDate)) {
        DayOfWeek day = currentDate.getDayOfWeek();
        if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
            totalWorkingDays++;
        }
        currentDate = currentDate.plusDays(1);
    }
    
    if (totalWorkingDays == 0) {
        return 0.0;
    }
    
    // Count attendance status
    long presentDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.PRESENT || 
                          att.getStatus() == AttendanceStatus.ON_TIME)
            .count();
    
    long halfDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.HALF_DAY)
            .count();
    
    long leaveDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.LEAVE)
            .count();
    
    long absentDays = monthlyAttendance.stream()
            .filter(att -> att.getStatus() == AttendanceStatus.ABSENT)
            .count();
    
    // Calculate effective attendance days
    double attendanceDays = presentDays + (halfDays * 0.5);
    
    // Calculate percentage based on working days
    double percentage = (attendanceDays / totalWorkingDays) * 100;
    
    // Ensure percentage is between 0 and 100
    return Math.max(0, Math.min(100, percentage));
}

    public Payroll generateMonthlyPayroll(Long empId, Month month, Year year) {
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + empId));

        // Check for duplicate payroll entry
        if (payrollRepository.existsByEmployeeEmpIdAndMonthAndYear(empId, month, year)) {
            throw new RuntimeException("Payroll already processed for this employee for the given month/year.");
        }

        // Fetch attendance percentage - NOW THIS METHOD EXISTS
        Double attendancePercentage = calculateAttendancePercentage(empId, month, year);

        // --- CALCULATION STEPS ---
        BigDecimal annualCtc = employee.getEmpCtc();
        
        // Calculate monthly gross from annual CTC
        BigDecimal grossMonthlySalary = annualCtc.divide(MONTHS_PER_YEAR, 2, RoundingMode.HALF_UP);

        // Adjust for Attendance (convert percentage to decimal)
        BigDecimal attendanceFactor = new BigDecimal(attendancePercentage).divide(new BigDecimal(100), 4, RoundingMode.HALF_UP);
        BigDecimal payableGross = grossMonthlySalary.multiply(attendanceFactor).setScale(2, RoundingMode.HALF_UP);

        // Calculate Components based on CTC structure
        BigDecimal basic = payableGross.multiply(BASIC_PERCENTAGE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal hra = payableGross.multiply(HRA_PERCENTAGE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal otherAllowances = payableGross.multiply(OTHER_ALLOWANCES_PERCENTAGE).setScale(2, RoundingMode.HALF_UP);
        
        // Total allowances = HRA + Other Allowances
        BigDecimal totalAllowances = hra.add(otherAllowances).setScale(2, RoundingMode.HALF_UP);

        // Calculate Taxable Income (Basic + Allowances - Standard Deductions)
        BigDecimal taxableIncome = basic.add(totalAllowances).subtract(STANDARD_DEDUCTIONS);
        if (taxableIncome.compareTo(BigDecimal.ZERO) < 0) {
            taxableIncome = BigDecimal.ZERO;
        }

        // Calculate Tax
        BigDecimal tax = taxableIncome.multiply(TAX_RATE_PERCENT).setScale(2, RoundingMode.HALF_UP);

        // Total Deductions = Tax + Standard Deductions
        BigDecimal totalDeductions = tax.add(STANDARD_DEDUCTIONS).setScale(2, RoundingMode.HALF_UP);

        // Calculate Net Salary
        BigDecimal netSalary = payableGross.subtract(totalDeductions).setScale(2, RoundingMode.HALF_UP);
        
        // Ensure net salary is not negative
        if (netSalary.compareTo(BigDecimal.ZERO) < 0) {
            netSalary = BigDecimal.ZERO;
        }

        // --- CREATE PAYROLL OBJECT ---
        Payroll payroll = new Payroll();
        payroll.setEmployee(employee);
        payroll.setMonth(month);
        payroll.setYear(year);
        payroll.setAttendancePercentage(attendancePercentage);
        payroll.setBasicSalary(basic);
        payroll.setAllowances(totalAllowances);
        payroll.setDeductions(totalDeductions);
        payroll.setTaxAmount(tax);
        payroll.setNetSalary(netSalary);
        
        // REMOVE THIS LINE - setGrossSalary doesn't exist in Payroll entity
        // payroll.setGrossSalary(payableGross);
        
        payroll.setPdfLink(null); // Will be set when PDF is generated

        return payrollRepository.save(payroll);
    }

    // Other methods remain the same...
    public List<Payroll> getPayrollByEmployeeId(Long empId) {
        return payrollRepository.findByEmployeeEmpId(empId);
    }

    public Payroll save(Payroll payroll) {
        return payrollRepository.save(payroll);
    }

    public Payroll updatePayroll(Payroll payroll) {
        return payrollRepository.save(payroll);
    }

    public void deletePayroll(Long payrollId) {
        payrollRepository.deleteById(payrollId);
    }

    public List<Payroll> findAll() {
        return payrollRepository.findAll();
    }

    public Payroll findPayrollById(Long payrollId) {
        return payrollRepository.findById(payrollId)
                .orElseThrow(() -> new RuntimeException("Payroll not found with ID: " + payrollId));
    }
}
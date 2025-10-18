package com.payroll.Service;


import com.payroll.Entity.Employee;
import com.payroll.Entity.Payroll;
import com.payroll.Repository.EmployeeRepository;
import com.payroll.Repository.PayrollRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Month;
import java.time.Year;
import java.util.List;
import java.util.Optional;

@Service
public class PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private AttendanceService attendanceService;

    // Define Constants (These can be moved to application.properties later)
    private static final BigDecimal MONTHS_PER_YEAR = new BigDecimal(12);
    private static final BigDecimal TAX_RATE_PERCENT = new BigDecimal("0.10"); // Example: 10% Flat Tax

    // 1. Core Logic: Calculate and Save Payroll
    public Payroll generateMonthlyPayroll(Long empId, Month month, Year year) {

        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + empId));

        // Check for duplicate payroll entry
        if (payrollRepository.existsByEmployeeEmpIdAndMonthAndYear(empId, month, year)) {
            throw new RuntimeException("Payroll already processed for this employee for the given month/year.");
        }

        // 💡 INTEGRATION POINT 1: Fetch the calculated attendance percentage
        Double attendancePercentage = attendanceService.calculateAttendancePercentage(empId, month, year);

        // --- CALCULATION STEPS ---
        BigDecimal annualCtc = employee.getEmpCtc();
        BigDecimal grossMonthlySalary = annualCtc.divide(MONTHS_PER_YEAR, 2, RoundingMode.HALF_UP);

        // Step 1: Adjust for Attendance (Use the calculated percentage)
        BigDecimal attendanceFactor = new BigDecimal(attendancePercentage);
        BigDecimal payableGross = grossMonthlySalary.multiply(attendanceFactor).setScale(2, RoundingMode.HALF_UP);

        // Step 2: Define Components (simplifying for now)
        // In a real app, you would fetch these from other tables
        BigDecimal basic = payableGross.multiply(new BigDecimal("0.60")); // 60% Basic
        BigDecimal allowances = payableGross.multiply(new BigDecimal("0.40")); // 40% Allowances
        BigDecimal deductions = new BigDecimal("1500.00"); // Fixed deduction example (e.g., insurance)

        // Step 3: Calculate Tax (TDS)
        BigDecimal taxableIncome = payableGross.subtract(deductions); // Simplified taxable base
        BigDecimal tax = taxableIncome.multiply(TAX_RATE_PERCENT).setScale(2, RoundingMode.HALF_UP);

        // Step 4: Calculate Net Salary
        BigDecimal netSalary = payableGross.subtract(deductions).subtract(tax);

        // --- CREATE PAYROLL OBJECT ---
        Payroll payroll = new Payroll();
        payroll.setEmployee(employee);
        payroll.setMonth(month);
        payroll.setYear(year);
        payroll.setAttendancePercentage(attendancePercentage);
        payroll.setBasicSalary(basic);
        payroll.setAllowances(allowances);
        payroll.setDeductions(deductions);
        payroll.setTaxAmount(tax);
        payroll.setNetSalary(netSalary.setScale(2, RoundingMode.HALF_UP));

        return payrollRepository.save(payroll);
    }

    // 2. READ Methods
    public List<Payroll> getPayrollByEmployeeId(Long empId) {
        return payrollRepository.findByEmployeeEmpId(empId);
    }

    // 3. Simple CRUD methods (for admin updates if needed)

    public Payroll save(Payroll payroll) {
        return payrollRepository.save(payroll);
    }


    /**
     * UPDATE: Saves or updates an existing Payroll object.
     * This is used by the PUT controller method to apply changes.
     */
    public Payroll updatePayroll(Payroll payroll) {
        // Since the business logic (calculation) is handled by the generate method,
        // this simple save is used for administrative corrections/updates.
        return payrollRepository.save(payroll);
    }

    /**
     * DELETE: Deletes a specific payroll record by its ID.
     */
    public void deletePayroll(Long payrollId) {
        payrollRepository.deleteById(payrollId);
    }


    //Find All
    public List<Payroll> findAll() {
        return payrollRepository.findAll();
    }


    
}

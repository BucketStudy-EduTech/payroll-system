package com.payroll.Service;




import com.payroll.DTO.MonthlySalarySummary;
import com.payroll.Repository.PayrollRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Year;
import java.util.List;

@Service
public class AnalyticsService {

    @Autowired
    private PayrollRepository payrollRepository;

    /**
     * Retrieves the total net salary paid out for each month of the given year.
     */
    public List<MonthlySalarySummary> getMonthlySalaryAnalytics(Year year) {
        // Simple call to the repository's custom query
        return payrollRepository.summarizeNetSalaryByMonth(year);
    }
}

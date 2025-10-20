package com.payroll.Repository;



// ... imports ...


import com.payroll.DTO.MonthlySalarySummary;
import com.payroll.Entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Month;
import java.time.Year;
import java.util.List;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll,Long> {
    boolean existsByEmployeeEmpIdAndMonthAndYear(Long empId, Month month, Year year);

    List<Payroll> findByEmployeeEmpId(Long empId);

    // In com/payroll/Repository/PayrollRepository.java
// In com/payroll/Repository/PayrollRepository.java

    @Query("SELECT new com.payroll.DTO.MonthlySalarySummary(" +
            "CAST(p.month AS string), " +
            "p.month, " +
            "SUM(p.netSalary)) " +
            "FROM Payroll p " +
            "WHERE p.year = :year " +
            "GROUP BY p.month " +
            "ORDER BY p.month")
    List<MonthlySalarySummary> summarizeNetSalaryByMonth(@Param("year") Year year);
}


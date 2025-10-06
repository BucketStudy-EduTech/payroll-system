package com.payroll.Repository;

import com.payroll.Entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Month;
import java.time.Year;
import java.util.List;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll,Long> {
    boolean existsByEmployeeEmpIdAndMonthAndYear(Long empId, Month month, Year year);

    List<Payroll> findByEmployeeEmpId(Long empId);
}

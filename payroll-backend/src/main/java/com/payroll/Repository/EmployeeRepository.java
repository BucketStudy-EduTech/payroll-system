package com.payroll.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.payroll.Entity.Employee;


@Repository
public interface EmployeeRepository extends JpaRepository<Employee,Long> {
    Employee findByEmpEmail(String email);
}

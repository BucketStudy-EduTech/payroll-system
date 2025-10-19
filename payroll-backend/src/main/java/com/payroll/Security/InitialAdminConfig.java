package com.payroll.Security;






import com.payroll.Entity.Department;
import com.payroll.Entity.Employee;
import com.payroll.Entity.Role;
import com.payroll.Entity.User;
import com.payroll.Repository.DepartmentRepository;
import com.payroll.Repository.EmployeeRepository;
import com.payroll.Repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

@Configuration
public class InitialAdminConfig {

    @Bean
    public CommandLineRunner initAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            // 💡 Injecting required Repositories
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository
    ) {
        return args -> {
            Optional<User> adminCheck = userRepository.findByUsername("admin@payroll.com");

            if (adminCheck.isEmpty()) {

                // 1. DUMMY DEPARTMENT CREATE KAREIN (Zaroori hai kyunki Employee ko Department chahiye)
                Department adminDept = departmentRepository.findByDeptName("System Administration")
                        .orElseGet(() -> {
                            Department dept = new Department();
                            dept.setDeptName("System Administration");
                            return departmentRepository.save(dept);
                        });

                // 2. DUMMY EMPLOYEE CREATE KAREIN
                Employee adminEmployee = new Employee();
                adminEmployee.setEmpFullname("System Administrator");
                adminEmployee.setEmpEmail("admin@payroll.com");
                adminEmployee.setEmpCtc(new BigDecimal("100000.00")); // Minimum CTC set karein
                adminEmployee.setEmpDOJ(LocalDate.now());
                adminEmployee.setDepartment(adminDept);

                // Employee ko database mein save karein
                adminEmployee = employeeRepository.save(adminEmployee);

                // 3. ADMIN USER CREATE KAREIN aur Employee se LINK karein
                User admin = new User();
                admin.setUsername("admin@payroll.com");
                admin.setPassword(passwordEncoder.encode("adminpass"));
                admin.setRole(Role.ADMIN);

                // 💡 FIX: Yahan Employee object ko link karein
                admin.setEmployee(adminEmployee);

                userRepository.save(admin);

                System.out.println("--- Default ADMIN user created and linked to employee record. ---");
            }
        };
    }
}

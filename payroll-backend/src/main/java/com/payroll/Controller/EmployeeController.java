package com.payroll.Controller;


import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.DTO.EmployeeRegistrationDto;
import com.payroll.Entity.Employee;
import com.payroll.Entity.Role;
import com.payroll.Entity.User;
import com.payroll.Service.EmployeeService;
import com.payroll.Service.UserService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/admin/employees")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private UserService userService;

    // POST: Create a new Employee
    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping
    public ResponseEntity<Employee> createEmployee(@RequestBody EmployeeRegistrationDto registrationDto) {

        // 1. Employee Entity Prepare karein (Manual Copying)
        Employee newEmployee = new Employee();

        // 💥 Manual DTO to Entity Mapping
        newEmployee.setEmpEmail(registrationDto.getUsername());
        newEmployee.setEmpFullname(registrationDto.getEmpFullname());
        newEmployee.setEmpCtc(registrationDto.getEmpCtc());
        newEmployee.setEmpDOJ(registrationDto.getEmpDOJ());

        // NOTE: Assuming the DTO correctly carries the Department Entity/ID
        newEmployee.setDepartment(registrationDto.getDepartment());

        // 2. Employee Master Data Save karein (This populates the empId)
        Employee savedEmployee = employeeService.saveEmployee(newEmployee);

        // 3. User Account Create karein (Registration)
        // This links the new User account (Role: EMPLOYEE) to the saved Employee record.
        userService.registerNewUser(
                registrationDto.getUsername(),
                registrationDto.getPassword(),
                Role.EMPLOYEE, // Role is always EMPLOYEE for this API
                savedEmployee
        );

        return new ResponseEntity<>(savedEmployee, HttpStatus.CREATED);
    }

    // GET: Get all Employees
    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }


    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {

        // 1. Ownership Check: Logged-in user ki details nikaalein
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // 2. Authorization Logic:
        // Agar user EMPLOYEE hai, aur requested ID (id) uske apne ID se match nahi karta...
        if (currentUser.getRole() == Role.EMPLOYEE &&
                currentUser.getEmployee() != null &&
                !currentUser.getEmployee().getEmpId().equals(id)) {

            // ... toh access deny kar dein.
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build(); // 403 Forbidden
        }
        // Note: Admin hamesha pass hoga.

        // 3. Data Retrieval (only runs if authorization passes)
        return employeeService.getEmployeeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT: Update Employee
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Employee> updateEmployee(@PathVariable Long id, @RequestBody Employee employeeDetails) {
        return employeeService.getEmployeeById(id)
                .map(existingEmployee -> {
                    // Update fields from request body
                    existingEmployee.setEmpFullname(employeeDetails.getEmpFullname());
                    existingEmployee.setEmpEmail(employeeDetails.getEmpEmail());
                    existingEmployee.setEmpCtc(employeeDetails.getEmpCtc());
                    // The department should also be updated if provided in employeeDetails
                    existingEmployee.setDepartment(employeeDetails.getDepartment());

                    Employee updatedEmployee = employeeService.saveEmployee(existingEmployee);
                    return ResponseEntity.ok(updatedEmployee);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE: Delete Employee
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        if (employeeService.getEmployeeById(id).isPresent()) {
            employeeService.deleteEmployee(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
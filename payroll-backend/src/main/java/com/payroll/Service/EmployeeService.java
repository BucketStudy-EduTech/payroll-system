package com.payroll.Service;


import com.payroll.Entity.Employee;
import com.payroll.Repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    // 1. CREATE / UPDATE
    public Employee saveEmployee(Employee employee) {
        return employeeRepository.save(employee);
    }

    // 2. READ ALL
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // 3. READ BY ID
    public Optional<Employee> getEmployeeById(Long id) {
        return employeeRepository.findById(id);
    }

    // 4. DELETE
    public void deleteEmployee(Long id) {
        employeeRepository.deleteById(id);
    }

    // Additional helpful method
    public Employee getEmployeeByEmail(String email) {
        return employeeRepository.findByEmpEmail(email);
    }
}

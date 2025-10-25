package com.payroll.Service;




import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.payroll.Entity.Employee;
import com.payroll.Entity.Role;
import com.payroll.Entity.User;
import com.payroll.Repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;



    // New User account banata hai
    public User registerNewUser(String username, String rawPassword, Role role, Employee employee) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username/Email already taken.");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(rawPassword)); // Encrypt password
        user.setRole(role);
        user.setEmployee(employee); // Link user to the new employee master record

        return userRepository.save(user);
    }


    // New Method: Finds the Employee linked to the logged-in username (email)
    public Employee getEmployeeByUsername(String username) {
        try {
            System.out.println("🔍 UserService.getEmployeeByUsername() called with username: " + username);
            
            // Find user by username (which is email)
            Optional<User> userOptional = userRepository.findByUsername(username);
            
            if (userOptional.isEmpty()) {
                System.err.println("❌ User not found with username: " + username);
                throw new RuntimeException("User not found");
            }
            
            User user = userOptional.get();
            System.out.println("✅ User found: " + user.getUsername() + ", Employee ID: " + user.getEmployee().getEmpId());
            
            // Get employee from user
            Employee employee = user.getEmployee();
            if (employee == null) {
                System.err.println("❌ Employee not found for user: " + username);
                throw new RuntimeException("Employee not found");
            }
            
            System.out.println("✅ Employee found: " + employee.getEmpFullname());
            return employee;
            
        } catch (Exception e) {
            System.err.println("❌ Error in getEmployeeByUsername: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to get employee by username: " + e.getMessage());
        }
    }

    
}
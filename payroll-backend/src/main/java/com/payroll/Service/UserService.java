package com.payroll.Service;




import com.payroll.Entity.Employee;
import com.payroll.Entity.Role;
import com.payroll.Entity.User;
import com.payroll.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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
        // 1. Find the User account
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // 2. Return the linked Employee (can be null if it's the main Admin)
        // We add a check here since the main Admin user doesn't have an emp_id linked
        if (user.getEmployee() == null) {
            throw new RuntimeException("Logged-in user is not linked to an Employee record.");
        }

        return user.getEmployee();
    }
}
package com.payroll.Security;


import com.payroll.Entity.Role;
import com.payroll.Entity.User;
import com.payroll.Repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Optional;

@Configuration
public class InitialAdminConfig {

    @Bean
    public CommandLineRunner initAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            Optional<User> adminCheck = userRepository.findByUsername("admin@payroll.com");

            // Agar Admin user maujood nahi hai, toh create karein
            if (adminCheck.isEmpty()) {
                User admin = new User();
                admin.setUsername("admin@payroll.com");
                // Password ko zaroor ENCODE karein!
                admin.setPassword(passwordEncoder.encode("adminpass"));
                admin.setRole(Role.ADMIN);
                // Employee field yahan null rahega, kyunki yeh sirf Admin account hai
                userRepository.save(admin);
                System.out.println("--- Default ADMIN user created: admin@payroll.com / adminpass ---");
            }
        };
    }
}

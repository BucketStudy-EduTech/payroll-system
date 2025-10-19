package com.payroll.Entity;



import jakarta.persistence.*;
// Import for Spring Security:
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails; // <-- ZAROORI IMPORT
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "user_account") // 'user' is often a reserved keyword, so we use 'user_account'
@Data
@AllArgsConstructor
@NoArgsConstructor
public class User implements UserDetails { // <-- UserDetails ZAROORI HAI

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(unique = true, nullable = false)
    private String username; // Employee ka email yahan use hoga

    @Column(nullable = false)
    private String password; // Encrypted password

    // Role (Admin/Employee)
    @Enumerated(EnumType.STRING)
    private Role role;

    // One-to-One link to Employee master data
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "emp_id", nullable = true) // Foreign Key to the employee table
    private Employee employee;

    // --- UserDetails ke ZAROORI Methods (Must be implemented) ---

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Role ko SimpleGrantedAuthority mein wrap karna zaroori hai
        return List.of(new SimpleGrantedAuthority(role.name()));
    }

    @Override
    public String getPassword() { return password; }

    @Override
    public String getUsername() { return username; } // Login ke liye

    // Baaki UserDetails flags (Default true rakhein)
    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return true; }


}

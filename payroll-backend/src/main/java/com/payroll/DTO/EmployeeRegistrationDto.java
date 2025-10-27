package com.payroll.DTO;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.payroll.Entity.Department;

import lombok.Data;

@Data
public class EmployeeRegistrationDto {
    // Employee Master Fields
    private String empFullname;
    private BigDecimal empCtc;
    private LocalDate empDOJ;
    private Department department; // Requires Dept ID
    private String empPosition; // Add this field

    // User/Login Fields
    private String username;  // Use email
    private String password;
}
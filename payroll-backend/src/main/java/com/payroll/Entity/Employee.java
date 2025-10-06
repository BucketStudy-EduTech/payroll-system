package com.payroll.Entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "employee")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long empId;

    private String empFullname;

    @Column(unique = true, nullable = false)
    private String empEmail;

    private BigDecimal empCtc; // Use BigDecimal for currency

    private LocalDate empDOJ; // Date of Joining

    // MAPPING: Many Employees belong to One Department
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dept_id", nullable = false) // Foreign Key in the employee table
    private Department department;


}

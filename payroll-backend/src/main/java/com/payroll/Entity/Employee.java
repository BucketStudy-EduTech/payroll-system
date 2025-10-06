package com.payroll.Entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "employee")
@AllArgsConstructor
@NoArgsConstructor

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

    @OneToMany(mappedBy = "employee", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore // <--- ADD THIS ANNOTATION
    private List<Payroll> payrollRecords;

    public List<Payroll> getPayrollRecords() {
        return payrollRecords;
    }

    public void setPayrollRecords(List<Payroll> payrollRecords) {
        this.payrollRecords = payrollRecords;
    }

    public Long getEmpId() {
        return empId;
    }

    public void setEmpId(Long empId) {
        this.empId = empId;
    }

    public String getEmpFullname() {
        return empFullname;
    }

    public void setEmpFullname(String empFullname) {
        this.empFullname = empFullname;
    }

    public String getEmpEmail() {
        return empEmail;
    }

    public void setEmpEmail(String empEmail) {
        this.empEmail = empEmail;
    }

    public BigDecimal getEmpCtc() {
        return empCtc;
    }

    public void setEmpCtc(BigDecimal empCtc) {
        this.empCtc = empCtc;
    }

    public LocalDate getEmpDOJ() {
        return empDOJ;
    }

    public void setEmpDOJ(LocalDate empDOJ) {
        this.empDOJ = empDOJ;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }
}

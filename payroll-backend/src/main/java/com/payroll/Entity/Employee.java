package com.payroll.Entity;


import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "employee")
@AllArgsConstructor
@NoArgsConstructor
@Data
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

    // --- 3. ATTENDANCE MAPPING ---
    // MAPPING: One Employee has Many Attendance Records
    @OneToMany(mappedBy = "employee", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore // Prevents infinite recursion when serializing Employee to JSON
    private List<Attendance> attendanceRecords;

    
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

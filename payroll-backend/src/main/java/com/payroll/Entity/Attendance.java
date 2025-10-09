package com.payroll.Entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * JPA Entity representing a single day's attendance record for an employee.
 * Logic: Links to the Employee entity and stores the date and status.
 */
@Entity
@Table(name = "attendance")
@Data
@NoArgsConstructor
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long attendanceId;

    // Foreign Key Relationship: Many Attendance records belong to one Employee
    @ManyToOne(fetch = FetchType.LAZY) // Lazy loading is usually better for lists
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    // The specific date of the attendance record
    @Column(nullable = false)
    private LocalDate attendanceDate;

    // Status: e.g., PRESENT, ABSENT, HALF_DAY, PAID_LEAVE, UNPAID_LEAVE
    @Column(nullable = false)
    private String status; 
    
    // Optional: for future use in time-based calculations (e.g., total hours worked)
    // private LocalTime timeIn;
    // private LocalTime timeOut;
}

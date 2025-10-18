package com.payroll.Entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import jakarta.persistence.*;
import lombok.*;

/**
 * JPA Entity representing a single day's attendance record for an employee.
 * Logic: Links to the Employee entity and stores the date and status.
 */
@Entity
@Table(name = "attendance")
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Getter
//@Setter
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attendance_id")
    private Long id;

    // Foreign Key: Many attendance records belong to one employee
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false) // Use 'employee_id' if that's the column name
    private Employee employee;

    // Date: Stores the day the attendance was recorded
    @Column(name = "attendance_date", nullable = false)
    private LocalDate date;

    // Time: Stores the exact check-in time (includes date and time)
    @Column(name = "check_in_time", nullable = false)
    private LocalDateTime checkInTime;

    // Time: Stores the exact check-out time (can be null initially)
    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;

    // Status: Suggested field to flag if the attendance was Late, On Time, etc.
    @Enumerated(EnumType.STRING)
    private AttendanceStatus status;

    /**
     * Helper method to calculate duration in hours.
     * This is useful for analytics but does not need to be stored in DB.
     */




    @Transient // This field will NOT be mapped to the database
    public long getWorkDurationHours() {
        if (checkInTime != null && checkOutTime != null) {
            // Calculate difference in hours
            return ChronoUnit.HOURS.between(checkInTime, checkOutTime);
        }
        return 0;
    }

    public Attendance() {
    }

    public Attendance(Long id, Employee employee, LocalDate date, LocalDateTime checkInTime, LocalDateTime checkOutTime, AttendanceStatus status) {
        this.id = id;
        this.employee = employee;
        this.date = date;
        this.checkInTime = checkInTime;
        this.checkOutTime = checkOutTime;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalDateTime getCheckInTime() {
        return checkInTime;
    }

    public void setCheckInTime(LocalDateTime checkInTime) {
        this.checkInTime = checkInTime;
    }

    public LocalDateTime getCheckOutTime() {
        return checkOutTime;
    }

    public void setCheckOutTime(LocalDateTime checkOutTime) {
        this.checkOutTime = checkOutTime;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }
}

package com.payroll.Entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import jakarta.persistence.*;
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
}

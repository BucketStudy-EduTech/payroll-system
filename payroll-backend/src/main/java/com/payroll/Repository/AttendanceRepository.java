package com.payroll.Repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.payroll.Entity.Attendance;
import com.payroll.Entity.Employee;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    /**
     * Logic: Custom finder method to fetch all attendance records for a specific employee
     * within a given date range (startMonth and endMonth).
     * This is crucial for calculating payroll.
     */
    List<Attendance> findByEmployeeAndAttendanceDateBetween(
            Employee employee, 
            LocalDate startMonth, 
            LocalDate endMonth
    );

    /**
     * Finds a specific attendance record by employee and date. Useful for updating manual entries.
     */
     Attendance findByEmployeeAndAttendanceDate(Employee employee, LocalDate attendanceDate);
}

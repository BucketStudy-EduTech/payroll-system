package com.payroll.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.payroll.Entity.Attendance;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    /**
     * 1. Check-in/Check-out ke liye: Ek Employee ka kisi khaas date ka record dhoondta hai.
     * @param empId Employee ki ID
     * @param date Jis din ka record chahiye
     */
    @Query("SELECT a FROM Attendance a WHERE a.employee.empId = :empId AND a.date = :date")
    Optional<Attendance> findByEmployeeEmpIdAndDate(@Param("empId") Long empId, @Param("date") LocalDate date);

    /**
     * 2. Payroll Calculation ke liye: Ek Employee ke liye pure mahine ke attendance records lata hai.
     * @param empId Employee ki ID
     * @param startDate Mahine ki shuruwat (e.g., 2025-10-01)
     * @param endDate Mahine ka ant (e.g., 2025-10-31)
     */
    @Query("SELECT a FROM Attendance a WHERE a.employee.empId = :empId AND a.date BETWEEN :startDate AND :endDate")
    List<Attendance> findByEmployeeEmpIdAndDateBetween(
            @Param("empId") Long empId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * 3. Get all attendance records for a specific date (for admin dashboard)
     */
    @Query("SELECT a FROM Attendance a WHERE a.date = :date")
    List<Attendance> findAllByDate(@Param("date") LocalDate date);
}
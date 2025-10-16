package com.payroll.Repository;





import com.payroll.Entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    /**
     * 1. Check-in/Check-out ke liye: Ek Employee ka kisi khaas date ka record dhoondta hai.
     * @param empId Employee ki ID
     * @param date Jis din ka record chahiye
     */
    Optional<Attendance> findByEmployeeEmpIdAndDate(Long empId, LocalDate date);

    /**
     * 2. Payroll Calculation ke liye: Ek Employee ke liye pure mahine ke attendance records lata hai.
     * @param empId Employee ki ID
     * @param startDate Mahine ki shuruwat (e.g., 2025-10-01)
     * @param endDate Mahine ka ant (e.g., 2025-10-31)
     */
    List<Attendance> findByEmployeeEmpIdAndDateBetween(
            Long empId,
            LocalDate startDate,
            LocalDate endDate
    );

    /**
     * 3. Analytics ke liye: Ek Employee ke liye pure saal ke records fetch karta hai.
     * Note: findByEmployeeEmpIdAndMonthAndYear ki bajaye, Date BETWEEN method zyada flexible aur efficient hota hai.
     */
  /*  List<Attendance> findByEmployeeEmpIdAndDateBetween(
            Long empId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );*/

    // Yahan hum sirf ek hi method (findByEmployeeEmpIdAndDateBetween) ko doosre context mein use kar sakte hain.

}
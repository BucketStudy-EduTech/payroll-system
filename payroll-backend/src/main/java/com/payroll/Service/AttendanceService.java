package com.payroll.Service;


import com.payroll.Entity.Attendance;
import com.payroll.Entity.AttendanceStatus;
import com.payroll.Entity.Employee;
import com.payroll.Repository.AttendanceRepository;
import com.payroll.Repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.Month;
import java.time.Year;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    // In AttendanceService.java

// ... (other methods) ...

    // --- 1. CHECK-IN LOGIC ---
    public Attendance recordCheckIn(Long empId) {
        LocalDate today = LocalDate.now();

        // 1. Employee ko database se fetch karein (Existing logic)
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + empId));

        // 2. Check karein ki employee ne already aaj check-in toh nahi kiya hai (Existing logic)
        Optional<Attendance> existingRecord = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today);

        if (existingRecord.isPresent()) {
            throw new RuntimeException("Employee already checked in today.");
        }

        // 3. Naya Attendance record banayein
        Attendance attendance = new Attendance();
        attendance.setEmployee(employee);
        attendance.setDate(today);
        attendance.setCheckInTime(LocalDateTime.now());

        // 💥 THE FINAL FIX: Status ko set karein, kyunki database mein woh NOT NULL hai.
        attendance.setStatus(AttendanceStatus.ON_TIME); // Assuming default is 'ON_TIME'

        return attendanceRepository.save(attendance);
    }

// ... (other methods) ...

    // --- 1. CHECK-IN LOGIC ---
   /* public Attendance recordCheckIn(Long empId) {
        LocalDate today = LocalDate.now();

        // 1. Employee ko database se fetch karein
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + empId));

        // 2. Check karein ki employee ne already aaj check-in toh nahi kiya hai
        Optional<Attendance> existingRecord = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today);

        if (existingRecord.isPresent()) {
            throw new RuntimeException("Employee already checked in today.");
        }

        // 3. Naya Attendance record banayein
        Attendance attendance = new Attendance();
        attendance.setEmployee(employee);
        attendance.setDate(today);
        attendance.setCheckInTime(LocalDateTime.now());
        // Status ON_TIME/LATE yahan set kar sakte hain (agar aapke paas office start time ka logic hai)

        return attendanceRepository.save(attendance);
    }
*/
    // --- 2. CHECK-OUT LOGIC ---
    public Attendance recordCheckOut(Long empId) {
        LocalDate today = LocalDate.now();

        // 1. Aaj ka check-in record dhoondhein
        Attendance record = attendanceRepository.findByEmployeeEmpIdAndDate(empId, today)
                .orElseThrow(() -> new RuntimeException("No check-in record found for today."));

        // 2. Check karein ki already check-out toh nahi kiya hai
        if (record.getCheckOutTime() != null) {
            throw new RuntimeException("Employee already checked out today.");
        }

        // 3. checkOutTime ko update karein
        record.setCheckOutTime(LocalDateTime.now());

        return attendanceRepository.save(record);
    }

    // --- 3. ATTENDANCE PERCENTAGE CALCULATION (CORE LOGIC) ---
    public Double calculateAttendancePercentage(Long empId, Month month, Year year) {

        YearMonth yearMonth = YearMonth.of(year.getValue(), month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        // Step 1: Mahine ke attendance records database se fetch karein
        List<Attendance> monthlyRecords = attendanceRepository
                .findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);

        // Step 2: Mahine mein total working days calculate karein (excluding Sundays)
        // Note: Aapko yahan public holidays ka logic bhi implement karna hoga.
        long totalDaysInMonth = yearMonth.lengthOfMonth();

        long totalWorkingDays = IntStream.rangeClosed(1, (int) totalDaysInMonth)
                .mapToObj(day -> LocalDate.of(year.getValue(), month, day))
                .filter(date -> date.getDayOfWeek() != DayOfWeek.SUNDAY)
                .count();

        // Step 3: Employee ke present days calculate karein
        // Hum un records ko 'present' maante hain jinka checkOutTime set hai.
        long presentDays = monthlyRecords.stream()
                .filter(r -> r.getCheckOutTime() != null)
                .count();

        // Edge case: Agar koi working days nahi hain toh 0 return karein
        if (totalWorkingDays == 0) {
            return 0.0;
        }

        // Step 4: Percentage calculate karein
        double percentage = ((double) presentDays / totalWorkingDays);

        // Return percentage (0.0 se 1.0 ke beech)
        return Math.min(1.0, percentage);
    }

    // --- 4. ATTENDANCE HISTORY (New Read Method) ---
    public List<Attendance> getAttendanceHistoryByEmployeeId(Long empId) {
        // Is method ko abhi pure saal 2025 ke records laane ke liye use karte hain,
        // ya aap isko zaroorat ke hisaab se month/year filter ke liye badal sakte hain.
        LocalDate startDate = LocalDate.of(2025, 1, 1);
        LocalDate endDate = LocalDate.of(2025, 12, 31);

        return attendanceRepository.findByEmployeeEmpIdAndDateBetween(empId, startDate, endDate);
    }
}
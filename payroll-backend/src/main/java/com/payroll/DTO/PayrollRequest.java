package com.payroll.DTO;

import java.time.Month;
import java.time.Year;

public class PayrollRequest {
    private Long empId;
    private Month month;
    private Year year;
//    private Double attendancePercentage;

    public Long getEmpId() {
        return empId;
    }

    public void setEmpId(Long empId) {
        this.empId = empId;
    }

    public Month getMonth() {
        return month;
    }

    public void setMonth(Month month) {
        this.month = month;
    }

    public Year getYear() {
        return year;
    }

    public void setYear(Year year) {
        this.year = year;
    }

//    public Double getAttendancePercentage() {
//        return attendancePercentage;
//    }
//
//    public void setAttendancePercentage(Double attendancePercentage) {
//        this.attendancePercentage = attendancePercentage;
//    }
}

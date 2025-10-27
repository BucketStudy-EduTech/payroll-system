package com.payroll.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceSummaryDTO {
    private Long empId;
    private String employeeName;
    private int month;
    private int year;
    private int totalWorkingDays;
    private int presentDays;
    private int halfDays;
    private int leaveDays;
    private int absentDays;
    private double attendancePercentage;
    private String remarks;
}
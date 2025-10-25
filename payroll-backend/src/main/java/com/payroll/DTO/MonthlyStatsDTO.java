package com.payroll.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyStatsDTO {
    private int month;
    private int year;
    private String monthName;
    private int presentDays;
    private int absentDays;
    private int halfDays;
    private int leaveDays;
    private int totalWorkingDays;
    private double attendancePercentage;
}
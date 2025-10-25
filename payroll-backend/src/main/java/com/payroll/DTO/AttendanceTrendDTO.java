package com.payroll.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceTrendDTO {
    private String month;
    private double attendancePercentage;
    private int presentDays;
    private int workingDays;
}
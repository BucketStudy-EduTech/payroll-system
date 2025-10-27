package com.payroll.DTO;

import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeAnalyticsDTO {
    private Long employeeId;
    private String employeeName;
    private String department;
    private String position;
    private MonthlyStatsDTO currentMonthStats;
    private List<MonthlyStatsDTO> monthlyTrend;
    private Map<String, Integer> attendanceDistribution;
    private Double productivityScore;
    private Map<String, Object> yearToDateStats;
}
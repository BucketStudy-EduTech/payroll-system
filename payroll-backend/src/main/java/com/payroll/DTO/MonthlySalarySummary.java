package com.payroll.DTO;


import java.math.BigDecimal;
import java.time.Month;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MonthlySalarySummary {

    private String month;
    private int monthNumber;
    private BigDecimal totalNetSalary;


    public MonthlySalarySummary(String monthName, java.time.Month monthEnum, java.math.BigDecimal totalNetSalary) {
        this.month = monthName;
        this.monthNumber = monthEnum.getValue();
        this.totalNetSalary = totalNetSalary;
    }
}
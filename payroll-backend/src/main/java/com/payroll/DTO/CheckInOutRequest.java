package com.payroll.DTO;

public class CheckInOutRequest {
    private Long empId;

    public Long getEmpId() {
        return empId;
    }

    public void setEmpId(Long empId) {
        this.empId = empId;
    }

    @Override
    public String toString() {
        return "CheckInOutRequest{empId=" + empId + '}';
    }
}

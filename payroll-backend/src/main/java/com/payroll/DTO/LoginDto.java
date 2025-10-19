package com.payroll.DTO;



import lombok.Data;

@Data
public class LoginDto {
    private String username; // Will be the employee's email
    private String password;

    /*public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }*/
}

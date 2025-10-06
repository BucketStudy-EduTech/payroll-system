package com.payroll.Controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class testcontroller {
    @RequestMapping()
    public String test(){
        return "Welcome to home page";
    }
}

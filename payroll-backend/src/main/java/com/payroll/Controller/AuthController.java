package com.payroll.Controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.payroll.DTO.JwtAuthResponse;
import com.payroll.DTO.LoginDto;
import com.payroll.Security.JwtTokenProvider;

@RestController

@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/auth")
public class AuthController {

    // Login process ko manage karta hai
    @Autowired
    private AuthenticationManager authenticationManager;

    // Token banane ke liye
    @Autowired
    private JwtTokenProvider jwtTokenProvider;


    @PostMapping("/login")
    public ResponseEntity<JwtAuthResponse> authenticateUser(@RequestBody LoginDto loginDto) {

        // 1. Credentials ko verify karna
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginDto.getUsername(), loginDto.getPassword()
                )
        );

        // 2. Verification successful, token generate karein
        String token = jwtTokenProvider.generateToken(authentication); 

        // 3. Token ko return karein
        return ResponseEntity.ok(new JwtAuthResponse(token));
    }
}

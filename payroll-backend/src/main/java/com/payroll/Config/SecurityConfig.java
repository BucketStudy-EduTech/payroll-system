package com.payroll.Config;



// ... imports ...
import com.payroll.Security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter; // <-- NEW IMPORT
import org.springframework.beans.factory.annotation.Autowired; // <-- ADD

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    // Inject the JWT Filter
    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    // NEW FIX 1: Inject your CustomUserDetailsService (which has the @Service annotation)
    @Autowired
    private UserDetailsService userDetailsService;

    @Bean
    public PasswordEncoder passwordEncoder() {
        // This creates and returns the BCrypt implementation of the PasswordEncoder interface
        return new BCryptPasswordEncoder();
    }

    // NEW FIX 2: Define the Authentication Provider Bean
    // This tells Spring Security how to get user data (from userDetailsService)
    // and how to verify the password (using passwordEncoder).
    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }


    // ... (PasswordEncoder aur AuthenticationManager Beans keep as is) ...
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // Stateless apps ke liye zaroori
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // Sessions OFF
                .authorizeHttpRequests(auth -> auth
                        // Sirf Login API public hai, baki sab secure
                        .requestMatchers("/api/auth/login").permitAll()
                        // baki sabhi requests ko authenticated hona zaroori hai
                        .anyRequest().authenticated()
                );

        // 💡 CRITICAL STEP: JWT Filter ko Spring ke default filter se pehle add karein
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}

package com.civicpulse.controller;

import com.civicpulse.dto.LoginRequest;
import com.civicpulse.dto.RegisterRequest;
import com.civicpulse.model.User;
import com.civicpulse.service.JwtService;
import com.civicpulse.service.UserService;
import com.civicpulse.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private OtpService otpService;

    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, Object>> sendOtp(@RequestBody Map<String, String> request) {
        String phoneNumber = request.get("phoneNumber");
        
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Phone number is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }

        String otp = otpService.generateOtp(phoneNumber);
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "OTP sent successfully to " + phoneNumber);
        response.put("otp", otp); // Remove this in production!
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> request) {
        String phoneNumber = request.get("phoneNumber");
        String otp = request.get("otp");

        boolean isValid = otpService.verifyOtp(phoneNumber, otp);

        Map<String, Object> response = new HashMap<>();
        if (isValid) {
            response.put("message", "OTP verified successfully");
            response.put("verified", true);
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Invalid OTP");
            response.put("verified", false);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(
            @Valid @RequestBody RegisterRequest request) {
        
        String role = request.getRole() != null ? request.getRole() : "citizen";
        User newUser = new User(request.getFullName(), request.getEmail(), request.getPassword(), role);
        
        // Set phone number if provided
        if (request.getPhoneNumber() != null) {
            newUser.setPhoneNumber(request.getPhoneNumber());
        }
        
        User savedUser = userService.register(newUser);
        String token = jwtService.generateToken(savedUser.getEmail());
        
        Map<String, Object> userInfo = sanitizeUser(savedUser);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "User registered successfully");
        response.put("user", userInfo);
        response.put("token", token);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody LoginRequest loginRequest) {
        
        String email = loginRequest.getEmail();
        String password = loginRequest.getPassword();
        String requestedRole = loginRequest.getRole();

        try {
            User user = userService.authenticate(email, password);
            
            if (requestedRole != null && !requestedRole.equalsIgnoreCase(user.getRole())) {
                throw new BadCredentialsException("Role mismatch");
            }
            
            String token = jwtService.generateToken(email);
            Map<String, Object> userInfo = sanitizeUser(user);
            Map<String, Object> response = new HashMap<>();
            response.put("user", userInfo);
            response.put("token", token);
            
            return ResponseEntity.ok(response);
        } catch (BadCredentialsException ex) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Invalid email or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> profile(
            @RequestHeader("Authorization") String authHeader) {
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(null);
        }
        
        String token = authHeader.substring(7);
        String email = jwtService.extractEmail(token);
        User user = userService.findByEmail(email);
        
        return ResponseEntity.ok(sanitizeUser(user));
    }

    private Map<String, Object> sanitizeUser(User user) {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("name", user.getName());
        userInfo.put("email", user.getEmail());
        userInfo.put("role", user.getRole());
        userInfo.put("phoneNumber", user.getPhoneNumber());
        return userInfo;
    }
}
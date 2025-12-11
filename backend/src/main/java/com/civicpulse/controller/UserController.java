package com.civicpulse.controller;

import com.civicpulse.model.User;
import com.civicpulse.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    @GetMapping("/officers")
    public ResponseEntity<?> getOfficers() {
        try {
            List<User> officers = userService.getOfficers();
            List<Object> officerData = officers.stream()
                .map(officer -> {
                    return new Object() {
                        public String id = officer.getId();
                        public String name = officer.getName();
                        public String email = officer.getEmail();
                        public String role = officer.getRole();
                    };
                })
                .collect(Collectors.toList());
            return ResponseEntity.ok(officerData);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body("Failed to retrieve officers: " + e.getMessage());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body("Failed to retrieve users: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody User userDetails) {
        try {
            User updatedUser = userService.updateUser(id, userDetails);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body("Failed to update user: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable String id) {
        try {
            User user = userService.findById(id);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body("User not found: " + e.getMessage());
        }
    }
}
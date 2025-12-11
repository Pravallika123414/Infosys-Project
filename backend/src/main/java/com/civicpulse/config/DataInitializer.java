package com.civicpulse.config;

import com.civicpulse.model.User;
import com.civicpulse.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create default users if they don't exist
        createUserIfNotExists("bpravallika0105@gmail.com", "Pravallika", "password123", "citizen");
        createUserIfNotExists("admin@civicpulse.com", "Admin User", "admin123", "admin");
        createUserIfNotExists("officer@civicpulse.com", "Officer User", "officer123", "officer");
        
        System.out.println("✅ Data initialization complete!");
        System.out.println("📝 Default users created:");
        System.out.println("   - Citizen: bpravallika0105@gmail.com / password123");
        System.out.println("   - Admin: admin@civicpulse.com / admin123");
        System.out.println("   - Officer: officer@civicpulse.com / officer123");
    }

    private void createUserIfNotExists(String email, String name, String password, String role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User(name, email, passwordEncoder.encode(password), role);
            userRepository.save(user);
            System.out.println("Created user: " + email + " with role: " + role);
        } else {
            System.out.println("User already exists: " + email);
        }
    }
}

package com.civicpulse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@SpringBootApplication
@EnableMongoRepositories(basePackages = "com.civicpulse.repository")
public class CivicPulseApplication {
    public static void main(String[] args) {
        SpringApplication.run(CivicPulseApplication.class, args);
    }
}
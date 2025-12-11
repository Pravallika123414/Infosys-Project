package com.civicpulse.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;

import jakarta.annotation.PostConstruct;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@Service
public class OtpService {
    
    @Value("${twilio.account.sid}")
    private String accountSid;

    @Value("${twilio.auth.token}")
    private String authToken;

    @Value("${twilio.phone.number}")
    private String fromPhoneNumber;

    private Map<String, String> otpStorage = new HashMap<>();
    private Random random = new Random();

    @PostConstruct
    public void init() {
        // Initialize Twilio only if credentials are provided and not placeholders
        if (accountSid != null && !accountSid.startsWith("YOUR_") && 
            authToken != null && !authToken.startsWith("YOUR_")) {
            try {
                Twilio.init(accountSid, authToken);
                System.out.println("Twilio initialized successfully");
            } catch (Exception e) {
                System.err.println("Failed to initialize Twilio: " + e.getMessage());
            }
        } else {
            System.out.println("Twilio credentials not found or are placeholders. SMS will not be sent.");
        }
    }

    public String generateOtp(String phoneNumber) {
        // Generate 6-digit OTP
        String otp = String.format("%06d", random.nextInt(1000000));
        
        // Store OTP with phone number as key
        otpStorage.put(phoneNumber, otp);
        
        // Send SMS using Twilio
        sendSms(phoneNumber, otp);
        
        // Also log to console for development/fallback
        System.out.println("OTP for " + phoneNumber + ": " + otp);
        
        return otp;
    }

    private void sendSms(String toPhoneNumber, String otp) {
        // Check if Twilio is configured
        if (accountSid == null || accountSid.startsWith("YOUR_") || 
            authToken == null || authToken.startsWith("YOUR_")) {
            System.out.println("Skipping SMS send: Twilio not configured.");
            return;
        }

        try {
            // Ensure phone number has country code (defaulting to +91 for India if missing)
            String formattedPhone = toPhoneNumber;
            if (!formattedPhone.startsWith("+")) {
                formattedPhone = "+91" + formattedPhone; 
            }

            Message message = Message.creator(
                    new PhoneNumber(formattedPhone),
                    new PhoneNumber(fromPhoneNumber),
                    "Your CivicPulse OTP is: " + otp
            ).create();

            System.out.println("SMS sent successfully. SID: " + message.getSid());
        } catch (Exception e) {
            System.err.println("Error sending SMS: " + e.getMessage());
            // We don't throw exception here to allow the flow to continue (user can use console OTP)
        }
    }

    public boolean verifyOtp(String phoneNumber, String otp) {
        String storedOtp = otpStorage.get(phoneNumber);
        
        if (storedOtp != null && storedOtp.equals(otp)) {
            // Remove OTP after successful verification
            otpStorage.remove(phoneNumber);
            return true;
        }
        
        return false;
    }

    public void clearOtp(String phoneNumber) {
        otpStorage.remove(phoneNumber);
    }
}

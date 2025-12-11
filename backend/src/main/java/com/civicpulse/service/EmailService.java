package com.civicpulse.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@civicpulse.com}")
    private String fromEmail;

    @Value("${email.enabled:false}")
    private boolean emailEnabled;

    public void sendAssignmentEmail(String toEmail, String officerName, String complaintTitle, String complaintId) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("Email not configured. Would have sent assignment email to: " + toEmail);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("New Complaint Assigned: " + complaintTitle);
            message.setText("Dear " + officerName + ",\n\n" +
                    "A new complaint has been assigned to you.\n\n" +
                    "Complaint ID: " + complaintId + "\n" +
                    "Title: " + complaintTitle + "\n\n" +
                    "Please log in to the officer dashboard to view details and take action.\n\n" +
                    "Best regards,\n" +
                    "CivicPulse Admin Team");

            mailSender.send(message);
            System.out.println("Assignment email sent to " + toEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    public void sendStatusUpdateEmail(String citizenEmail, String citizenName, 
                                      String complaintId, String complaintTitle, 
                                      String newStatus) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("Email not configured. Would have sent status update email to: " + citizenEmail);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(citizenEmail);
            message.setSubject("Complaint Status Updated - CivicPulse");
            message.setText(String.format(
                "Dear %s,\n\n" +
                "Your complaint status has been updated.\n\n" +
                "Complaint ID: %s\n" +
                "Title: %s\n" +
                "New Status: %s\n\n" +
                "You can view the details and track progress by logging into CivicPulse.\n\n" +
                "Best regards,\n" +
                "CivicPulse Team",
                citizenName, complaintId, complaintTitle, newStatus
            ));

            mailSender.send(message);
            System.out.println("Status update email sent to: " + citizenEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    public void sendResolutionEmail(String citizenEmail, String citizenName, 
                                   String complaintId, String complaintTitle, 
                                   String resolutionNote) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("Email not configured. Would have sent resolution email to: " + citizenEmail);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(citizenEmail);
            message.setSubject("Complaint Resolved - CivicPulse");
            message.setText(String.format(
                "Dear %s,\n\n" +
                "Your complaint has been resolved.\n\n" +
                "Complaint ID: %s\n" +
                "Title: %s\n\n" +
                "Resolution Details:\n%s\n\n" +
                "Thank you for using CivicPulse. We appreciate your feedback!\n\n" +
                "Best regards,\n" +
                "CivicPulse Team",
                citizenName, complaintId, complaintTitle, resolutionNote
            ));

            mailSender.send(message);
            System.out.println("Resolution email sent to: " + citizenEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    public void sendCommentNotificationEmail(String recipientEmail, String recipientName,
                                            String complaintId, String complaintTitle,
                                            String commenterName, String commentContent) {
        if (!emailEnabled || mailSender == null) {
            System.out.println("Email not configured. Would have sent comment notification to: " + recipientEmail);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(recipientEmail);
            message.setSubject("New Comment on Your Complaint - CivicPulse");
            message.setText(String.format(
                "Dear %s,\n\n" +
                "A new comment has been added to your complaint.\n\n" +
                "Complaint ID: %s\n" +
                "Title: %s\n\n" +
                "Comment by %s:\n%s\n\n" +
                "Log in to CivicPulse to view and respond.\n\n" +
                "Best regards,\n" +
                "CivicPulse Team",
                recipientName, complaintId, complaintTitle, commenterName, commentContent
            ));

            mailSender.send(message);
            System.out.println("Comment notification sent to: " + recipientEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }
}

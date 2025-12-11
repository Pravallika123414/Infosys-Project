package com.civicpulse.service;

import com.civicpulse.model.Complaint;
import com.civicpulse.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Date;
import java.util.List;
import java.util.Map;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    private final java.nio.file.Path rootLocation = java.nio.file.Paths.get(".").toAbsolutePath().normalize().resolve("uploads");

    @jakarta.annotation.PostConstruct
    public void init() {
        try {
            java.nio.file.Files.createDirectories(rootLocation);
            System.out.println("Uploads directory initialized at: " + rootLocation.toString());
        } catch (java.io.IOException e) {
            throw new RuntimeException("Could not initialize storage location", e);
        }
    }

    private String saveFile(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new RuntimeException("Failed to store empty file.");
            }
            String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            java.nio.file.Files.copy(file.getInputStream(), rootLocation.resolve(filename), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            return filename;
        } catch (java.io.IOException e) {
            throw new RuntimeException("Failed to store file.", e);
        }
    }

    public Complaint submitComplaint(
            String title,
            String description,
            String category,
            String subcategory,
            String location,
            MultipartFile file,
            String userId,
            Double latitude,
            Double longitude
    ) {
        Complaint c = new Complaint();
        c.setTitle(title);
        c.setDescription(description);
        c.setCategory(category);
        c.setSubcategory(subcategory);
        c.setLocation(location);
        c.setUserId(userId);
        c.setStatus("Pending");
        c.setPriority("Normal");

        // Set geolocation if provided
        if (latitude != null && longitude != null) {
            c.setLatitude(latitude);
            c.setLongitude(longitude);
        }

        // Optional file upload
        if (file != null && !file.isEmpty()) {
            String filename = saveFile(file);
            c.setImageUrl(filename);
        }

        c.setCreatedAt(new Date());
        c.setUpdatedAt(new Date());

        return complaintRepository.save(c);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public List<Complaint> getComplaintsByUser(String userId) {
        return complaintRepository.findByUserId(userId);
    }

    public List<Map<String, Object>> getComplaintsByStatus() {
        List<Complaint> complaints = complaintRepository.findAll();
        Map<String, Long> statusCounts = new java.util.HashMap<>();
        
        for (Complaint complaint : complaints) {
            String status = complaint.getStatus();
            statusCounts.put(status, statusCounts.getOrDefault(status, 0L) + 1);
        }
        
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, Long> entry : statusCounts.entrySet()) {
            Map<String, Object> item = new java.util.HashMap<>();
            item.put("status", entry.getKey());
            item.put("count", entry.getValue());
            result.add(item);
        }
        
        return result;
    }

    public List<Map<String, Object>> getComplaintsByCategory() {
        List<Complaint> complaints = complaintRepository.findAll();
        Map<String, Long> categoryCounts = new java.util.HashMap<>();
        
        for (Complaint complaint : complaints) {
            String category = complaint.getCategory();
            categoryCounts.put(category, categoryCounts.getOrDefault(category, 0L) + 1);
        }
        
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, Long> entry : categoryCounts.entrySet()) {
            Map<String, Object> item = new java.util.HashMap<>();
            item.put("category", entry.getKey());
            item.put("count", entry.getValue());
            result.add(item);
        }
        
        return result;
    }

    // User-specific chart data methods
    public List\u003cMap\u003cString, Object\u003e\u003e getComplaintsByStatusForUser(String userId) {
        List\u003cComplaint\u003e complaints = complaintRepository.findByUserId(userId);
        Map\u003cString, Long\u003e statusCounts = new java.util.HashMap\u003c\u003e();
        
        for (Complaint complaint : complaints) {
            String status = complaint.getStatus();
            statusCounts.put(status, statusCounts.getOrDefault(status, 0L) + 1);
        }
        
        List\u003cMap\u003cString, Object\u003e\u003e result = new java.util.ArrayList\u003c\u003e();
        for (Map.Entry\u003cString, Long\u003e entry : statusCounts.entrySet()) {
            Map\u003cString, Object\u003e item = new java.util.HashMap\u003c\u003e();
            item.put("status", entry.getKey());
            item.put("count", entry.getValue());
            result.add(item);
        }
        
        return result;
    }

    public List\u003cMap\u003cString, Object\u003e\u003e getComplaintsByCategoryForUser(String userId) {
        List\u003cComplaint\u003e complaints = complaintRepository.findByUserId(userId);
        Map\u003cString, Long\u003e categoryCounts = new java.util.HashMap\u003c\u003e();
        
        for (Complaint complaint : complaints) {
            String category = complaint.getCategory();
            categoryCounts.put(category, categoryCounts.getOrDefault(category, 0L) + 1);
        }
        
        List\u003cMap\u003cString, Object\u003e\u003e result = new java.util.ArrayList\u003c\u003e();
        for (Map.Entry\u003cString, Long\u003e entry : categoryCounts.entrySet()) {
            Map\u003cString, Object\u003e item = new java.util.HashMap\u003c\u003e();
            item.put("category", entry.getKey());
            item.put("count", entry.getValue());
            result.add(item);
        }
        
        return result;
    }

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserService userService;

    // Admin Operations
    public Complaint assignComplaint(String id, String officerId, String priority) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setOfficerId(officerId);
        complaint.setStatus("Assigned");
        
        if (priority != null && !priority.isEmpty()) {
            complaint.setPriority(priority);
        }
        
        complaint.setUpdatedAt(new Date());
        
        Complaint savedComplaint = complaintRepository.save(complaint);

        // Send email notification
        try {
            com.civicpulse.model.User officer = userService.findById(officerId);
            emailService.sendAssignmentEmail(officer.getEmail(), officer.getName(), complaint.getTitle(), complaint.getId());
        } catch (Exception e) {
            System.err.println("Failed to send assignment email: " + e.getMessage());
        }

        return savedComplaint;
    }

    public Complaint updatePriority(String id, String priority) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setPriority(priority);
        complaint.setUpdatedAt(new Date());
        
        return complaintRepository.save(complaint);
    }

    public Complaint updateStatus(String id, String status) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setStatus(status);
        complaint.setUpdatedAt(new Date());
        
        return complaintRepository.save(complaint);
    }

    public Complaint addResolution(String id, String resolutionNote) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setResolutionNote(resolutionNote);
        complaint.setStatus("Resolved");
        complaint.setUpdatedAt(new Date());
        
        return complaintRepository.save(complaint);
    }

    public List<Complaint> filterComplaints(String category, String status) {
        List<Complaint> complaints = complaintRepository.findAll();
        
        if (category != null && !category.isEmpty()) {
            complaints = complaints.stream()
                    .filter(c -> category.equals(c.getCategory()))
                    .collect(java.util.stream.Collectors.toList());
        }
        
        if (status != null && !status.isEmpty()) {
            complaints = complaints.stream()
                    .filter(c -> status.equals(c.getStatus()))
                    .collect(java.util.stream.Collectors.toList());
        }
        
        return complaints;
    }

    public List<Complaint> getComplaintsByOfficer(String officerId) {
        return complaintRepository.findByOfficerId(officerId);
    }

    public Complaint resolveComplaint(String id, String resolutionNote, MultipartFile proofImage) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setResolutionNote(resolutionNote);
        complaint.setStatus("Resolved");
        
        if (proofImage != null && !proofImage.isEmpty()) {
            String filename = saveFile(proofImage);
            complaint.setProofImageUrl(filename);
        }
        
        complaint.setUpdatedAt(new Date());
        return complaintRepository.save(complaint);
    }

    public Complaint updateComplaint(String id, String status, String resolutionNote, MultipartFile proofImage) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (status != null && !status.isEmpty()) {
            complaint.setStatus(status);
            
            // If status is being changed to "Pending", it means the complaint is being reopened
            // Clear officer assignment, resolution data, and previous feedback
            if ("Pending".equals(status)) {
                complaint.setOfficerId(null);
                complaint.setResolutionNote(null);
                complaint.setProofImageUrl(null);
                complaint.setRating(null);           // Clear previous rating
                complaint.setFeedbackComment(null);  // Clear previous feedback comment
            }
        }
        if (resolutionNote != null && !resolutionNote.isEmpty()) {
            complaint.setResolutionNote(resolutionNote);
        }
        if (proofImage != null && !proofImage.isEmpty()) {
            String filename = saveFile(proofImage);
            complaint.setProofImageUrl(filename);
        }

        complaint.setUpdatedAt(new Date());
        return complaintRepository.save(complaint);
    }

    public Complaint submitFeedback(String id, Integer rating, String feedbackComment) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setRating(rating);
        complaint.setFeedbackComment(feedbackComment);
        complaint.setUpdatedAt(new Date());
        
        return complaintRepository.save(complaint);
    }
    public List<Map<String, Object>> getComplaintsByZone() {
        List<Complaint> complaints = complaintRepository.findAll();
        Map<String, Long> zoneCounts = new java.util.HashMap<>();
        
        for (Complaint complaint : complaints) {
            String location = complaint.getLocation();
            if (location != null && !location.trim().isEmpty()) {
                zoneCounts.put(location, zoneCounts.getOrDefault(location, 0L) + 1);
            }
        }
        
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, Long> entry : zoneCounts.entrySet()) {
            Map<String, Object> item = new java.util.HashMap<>();
            item.put("zone", entry.getKey());
            item.put("count", entry.getValue());
            result.add(item);
        }
        return result;
    }

    public List<Map<String, Object>> getSLAPerformance() {
        List<Complaint> complaints = complaintRepository.findAll();
        Map<String, List<Long>> priorityTimes = new java.util.HashMap<>();
        
        for (Complaint c : complaints) {
            if ("Resolved".equals(c.getStatus()) && c.getCreatedAt() != null && c.getUpdatedAt() != null) {
                long diffInMillies = Math.abs(c.getUpdatedAt().getTime() - c.getCreatedAt().getTime());
                long diffInHours = java.util.concurrent.TimeUnit.HOURS.convert(diffInMillies, java.util.concurrent.TimeUnit.MILLISECONDS);
                
                String priority = c.getPriority() != null ? c.getPriority() : "Normal";
                priorityTimes.computeIfAbsent(priority, k -> new java.util.ArrayList<>()).add(diffInHours);
            }
        }
        
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, List<Long>> entry : priorityTimes.entrySet()) {
            double average = entry.getValue().stream().mapToLong(val -> val).average().orElse(0.0);
            Map<String, Object> item = new java.util.HashMap<>();
            item.put("priority", entry.getKey());
            item.put("avgResolutionTimeHours", Math.round(average * 100.0) / 100.0);
            item.put("totalResolved", entry.getValue().size());
            result.add(item);
        }
        return result;
    }

    public List<Map<String, Object>> getRedZones() {
        List<Map<String, Object>> zones = getComplaintsByZone();
        // Sort by count descending and take top 5
        zones.sort((a, b) -> Long.compare((Long) b.get("count"), (Long) a.get("count")));
        return zones.stream().limit(5).collect(java.util.stream.Collectors.toList());
    }

    public Complaint reopenComplaint(String id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        
        complaint.setStatus("Pending"); // Send back to Admin
        complaint.setOfficerId(null);   // Clear assigned officer
        complaint.setResolutionNote(null);
        complaint.setProofImageUrl(null); // Clear proof image
        complaint.setUpdatedAt(new Date());
        
        return complaintRepository.save(complaint);
    }

    public List<Map<String, Object>> getCategoriesByTimePeriod(String timePeriod) {
        List<Complaint> complaints = complaintRepository.findAll();
        java.util.Calendar calendar = java.util.Calendar.getInstance();
        Date now = new Date();
        Date startDate;

        // Calculate start date based on time period
        switch (timePeriod.toLowerCase()) {
            case "weekly":
                calendar.setTime(now);
                calendar.add(java.util.Calendar.DAY_OF_YEAR, -7);
                startDate = calendar.getTime();
                break;
            case "monthly":
                calendar.setTime(now);
                calendar.add(java.util.Calendar.MONTH, -1);
                startDate = calendar.getTime();
                break;
            case "yearly":
                calendar.setTime(now);
                calendar.add(java.util.Calendar.YEAR, -1);
                startDate = calendar.getTime();
                break;
            default:
                // Default to monthly
                calendar.setTime(now);
                calendar.add(java.util.Calendar.MONTH, -1);
                startDate = calendar.getTime();
        }

        // Filter complaints by date and count by category
        Map<String, Long> categoryCounts = new java.util.HashMap<>();
        for (Complaint complaint : complaints) {
            if (complaint.getCreatedAt() != null && complaint.getCreatedAt().after(startDate)) {
                String category = complaint.getCategory();
                categoryCounts.put(category, categoryCounts.getOrDefault(category, 0L) + 1);
            }
        }

        // Convert to list format
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map.Entry<String, Long> entry : categoryCounts.entrySet()) {
            Map<String, Object> item = new java.util.HashMap<>();
            item.put("name", entry.getKey());
            item.put("value", entry.getValue());
            result.add(item);
        }

        return result;
    }
    
    public void deleteComplaint(String id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaintRepository.delete(complaint);
    }
}


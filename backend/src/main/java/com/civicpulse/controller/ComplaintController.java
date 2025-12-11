package com.civicpulse.controller;

import com.civicpulse.model.Complaint;
import com.civicpulse.service.ComplaintService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class ComplaintController {

    @Autowired
    private ComplaintService complaintService;

    @PostMapping("/create")
    public Complaint submitComplaint(
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam String category,
            @RequestParam(required = false) String subcategory,
            @RequestParam String location,
            @RequestParam(required = false) MultipartFile file,
            @RequestParam String userId,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude
    ) {
        return complaintService.submitComplaint(
                title, description, category, subcategory, location, file, userId, latitude, longitude
        );
    }

    @GetMapping
    public List<Complaint> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    @GetMapping("/user/{userId}")
    public List<Complaint> getComplaintsByUser(@PathVariable String userId) {
        return complaintService.getComplaintsByUser(userId);
    }

    @GetMapping("/status-count")
    public List<Map<String, Object>> getComplaintsByStatus() {
        return complaintService.getComplaintsByStatus();
    }

    @GetMapping("/category-count")
    public List<Map<String, Object>> getComplaintsByCategory() {
        return complaintService.getComplaintsByCategory();
    }

    @GetMapping("/category-count/time/{timePeriod}")
    public List<Map<String, Object>> getCategoriesByTimePeriod(@PathVariable String timePeriod) {
        return complaintService.getCategoriesByTimePeriod(timePeriod);
    }


    // User-specific chart endpoints
    @GetMapping("/status-count/user/{userId}")
    public List<Map<String, Object>> getComplaintsByStatusForUser(@PathVariable String userId) {
        return complaintService.getComplaintsByStatusForUser(userId);
    }

    @GetMapping("/category-count/user/{userId}")
    public List<Map<String, Object>> getComplaintsByCategoryForUser(@PathVariable String userId) {
        return complaintService.getComplaintsByCategoryForUser(userId);
    }

    @GetMapping("/zone-count")
    public List<Map<String, Object>> getComplaintsByZone() {
        return complaintService.getComplaintsByZone();
    }

    @GetMapping("/sla-performance")
    public List<Map<String, Object>> getSLAPerformance() {
        return complaintService.getSLAPerformance();
    }

    @GetMapping("/red-zones")
    public List<Map<String, Object>> getRedZones() {
        return complaintService.getRedZones();
    }

    // Admin Operations
    @PutMapping("/{id}/assign")
    public Complaint assignComplaint(
            @PathVariable String id,
            @RequestParam String officerId,
            @RequestParam(required = false) String priority
    ) {
        return complaintService.assignComplaint(id, officerId, priority);
    }

    @PutMapping("/{id}/priority")
    public Complaint updatePriority(
            @PathVariable String id,
            @RequestParam String priority
    ) {
        return complaintService.updatePriority(id, priority);
    }

    @PutMapping("/{id}/status")
    public Complaint updateStatus(
            @PathVariable String id,
            @RequestParam String status
    ) {
        return complaintService.updateStatus(id, status);
    }

    @PutMapping("/{id}/resolution")
    public Complaint addResolution(
            @PathVariable String id,
            @RequestParam String resolutionNote
    ) {
        return complaintService.addResolution(id, resolutionNote);
    }

    @GetMapping("/filter")
    public List<Complaint> filterComplaints(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status
    ) {
        return complaintService.filterComplaints(category, status);
    }
    @GetMapping("/officer/{officerId}")
    public List<Complaint> getComplaintsByOfficer(@PathVariable String officerId) {
        return complaintService.getComplaintsByOfficer(officerId);
    }

    @PostMapping("/{id}/resolve")
    public Complaint resolveComplaint(
            @PathVariable String id,
            @RequestParam String resolutionNote,
            @RequestParam(required = false) MultipartFile proofImage
    ) {
        return complaintService.resolveComplaint(id, resolutionNote, proofImage);
    }
    @PostMapping("/{id}/update")
    public Complaint updateComplaint(
            @PathVariable String id,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String resolutionNote,
            @RequestParam(required = false) MultipartFile proofImage
    ) {
        return complaintService.updateComplaint(id, status, resolutionNote, proofImage);
    }


    @PostMapping("/{id}/feedback")
    public Complaint submitFeedback(
            @PathVariable String id,
            @RequestParam Integer rating,
            @RequestParam String feedbackComment
    ) {
        return complaintService.submitFeedback(id, rating, feedbackComment);
    }

    @PostMapping("/{id}/reopen")
    public Complaint reopenComplaint(@PathVariable String id) {
        return complaintService.reopenComplaint(id);
    }

    @DeleteMapping("/{id}")
    public void deleteComplaint(@PathVariable String id) {
        complaintService.deleteComplaint(id);
    }
}


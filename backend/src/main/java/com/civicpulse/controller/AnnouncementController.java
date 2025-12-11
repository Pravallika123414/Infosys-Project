package com.civicpulse.controller;

import com.civicpulse.model.Announcement;
import com.civicpulse.service.AnnouncementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@CrossOrigin(origins = "*")
public class AnnouncementController {

    @Autowired
    private AnnouncementService announcementService;

    @PostMapping("/create")
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody Announcement announcement) {
        System.out.println("Received announcement request: " + announcement);
        if (announcement != null) {
            System.out.println("Title: " + announcement.getTitle());
            System.out.println("Content: " + announcement.getContent());
            System.out.println("Type: " + announcement.getType());
        }
        Announcement createdAnnouncement = announcementService.createAnnouncement(
            announcement.getTitle(), 
            announcement.getContent(), 
            announcement.getType()
        );
        return ResponseEntity.ok(createdAnnouncement);
    }

    @GetMapping
    public ResponseEntity<List<Announcement>> getAllAnnouncements() {
        List<Announcement> announcements = announcementService.getAllAnnouncements();
        return ResponseEntity.ok(announcements);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteAnnouncement(@PathVariable String id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok("Announcement deleted successfully");
    }
}

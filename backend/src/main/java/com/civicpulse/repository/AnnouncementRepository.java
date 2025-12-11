package com.civicpulse.repository;

import com.civicpulse.model.Announcement;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnouncementRepository extends MongoRepository<Announcement, String> {
    // Find all announcements ordered by creation date descending (newest first)
    List<Announcement> findAllByOrderByCreatedAtDesc();
}

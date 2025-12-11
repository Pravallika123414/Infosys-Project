package com.civicpulse.repository;

import com.civicpulse.model.Comment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends MongoRepository<Comment, String> {
    // Find all comments for a specific complaint, ordered by creation date
    List<Comment> findByComplaintIdOrderByCreatedAtAsc(String complaintId);
    
    // Count comments for a complaint
    long countByComplaintId(String complaintId);
}

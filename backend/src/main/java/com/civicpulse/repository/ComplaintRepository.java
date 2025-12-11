package com.civicpulse.repository;

import com.civicpulse.model.Complaint;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ComplaintRepository extends MongoRepository<Complaint, String> {
    List<Complaint> findByUserId(String userId);
    List<Complaint> findByOfficerId(String officerId);
    List<Complaint> findByStatus(String status);
    List<Complaint> findByCategory(String category);
}

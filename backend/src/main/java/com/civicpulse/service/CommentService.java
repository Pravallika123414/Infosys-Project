package com.civicpulse.service;

import com.civicpulse.model.Comment;
import com.civicpulse.repository.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    public Comment addComment(String complaintId, String userId, String userName, 
                              String userRole, String content) {
        Comment comment = new Comment(complaintId, userId, userName, userRole, content);
        return commentRepository.save(comment);
    }

    public List<Comment> getCommentsByComplaintId(String complaintId) {
        return commentRepository.findByComplaintIdOrderByCreatedAtAsc(complaintId);
    }

    public long getCommentCount(String complaintId) {
        return commentRepository.countByComplaintId(complaintId);
    }

    public void deleteComment(String commentId) {
        commentRepository.deleteById(commentId);
    }
}

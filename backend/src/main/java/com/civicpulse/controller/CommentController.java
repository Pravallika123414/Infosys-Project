package com.civicpulse.controller;

import com.civicpulse.model.Comment;
import com.civicpulse.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "*")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @PostMapping
    public ResponseEntity<Comment> addComment(@RequestBody Map<String, String> request) {
        String complaintId = request.get("complaintId");
        String userId = request.get("userId");
        String userName = request.get("userName");
        String userRole = request.get("userRole");
        String content = request.get("content");

        Comment comment = commentService.addComment(complaintId, userId, userName, userRole, content);
        return ResponseEntity.ok(comment);
    }

    @GetMapping("/complaint/{complaintId}")
    public ResponseEntity<List<Comment>> getCommentsForComplaint(@PathVariable String complaintId) {
        List<Comment> comments = commentService.getCommentsByComplaintId(complaintId);
        return ResponseEntity.ok(comments);
    }

    @GetMapping("/complaint/{complaintId}/count")
    public ResponseEntity<Map<String, Long>> getCommentCount(@PathVariable String complaintId) {
        long count = commentService.getCommentCount(complaintId);
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<String> deleteComment(@PathVariable String commentId) {
        commentService.deleteComment(commentId);
        return ResponseEntity.ok("Comment deleted successfully");
    }
}

package com.civicpulse.dto;

import com.civicpulse.model.Priority;

public class UpdatePriorityRequest {
    private Priority priority;
    
    public Priority getPriority() {
        return priority;
    }
    
    public void setPriority(Priority priority) {
        this.priority = priority;
    }
}
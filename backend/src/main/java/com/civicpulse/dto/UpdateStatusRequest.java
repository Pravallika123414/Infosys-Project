package com.civicpulse.dto; 
import com.civicpulse.model.ComplaintStatus; 
public class UpdateStatusRequest { 
    private ComplaintStatus status; 
    public ComplaintStatus getStatus() { return status; } 
    public void setStatus(ComplaintStatus status) {
         this.status = status; } }
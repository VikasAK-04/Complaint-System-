package com.project.Complaint.system.model;

public class UpdateStatusRequest {

    private String status;
    private String notes;

    // Constructors
    public UpdateStatusRequest() {}

    // Getters and Setters
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
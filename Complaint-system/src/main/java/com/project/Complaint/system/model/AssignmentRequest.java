package com.project.Complaint.system.model;

public class AssignmentRequest {

    private Long complaintId;
    private Long vendorId;
    private String notes;

    // Constructors
    public AssignmentRequest() {}

    // Getters and Setters
    public Long getComplaintId() { return complaintId; }
    public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }

    public Long getVendorId() { return vendorId; }
    public void setVendorId(Long vendorId) { this.vendorId = vendorId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
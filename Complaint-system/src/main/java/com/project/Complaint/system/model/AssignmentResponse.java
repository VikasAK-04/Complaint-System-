package com.project.Complaint.system.model;

import java.time.LocalDateTime;

public class AssignmentResponse {

    private Long assignmentId;
    private Long complaintId;
    private String complaintTitle;
    private String complaintDescription;
    private String categoryName;
    private String location;
    private String evidenceImageData;
    private String evidenceFileName;
    private String evidenceContentType;
    private String vendorName;
    private String assignedByName;
    private String status;
    private String notes;
    private LocalDateTime assignedAt;
    private LocalDateTime completedAt;

    // Constructor
    public AssignmentResponse(Assignment assignment) {
        this.assignmentId = assignment.getAssignmentId();
        this.complaintId = assignment.getComplaint().getComplaintId();
        this.complaintTitle = assignment.getComplaint().getTitle();
        this.complaintDescription = assignment.getComplaint().getDescription();
        this.categoryName = assignment.getComplaint().getCategory() != null ? assignment.getComplaint().getCategory().getName() : null;
        this.location = assignment.getComplaint().getLocation();
        this.evidenceImageData = assignment.getComplaint().getEvidenceImageData();
        this.evidenceFileName = assignment.getComplaint().getEvidenceFileName();
        this.evidenceContentType = assignment.getComplaint().getEvidenceContentType();
        this.vendorName = assignment.getVendor().getFullName();
        this.assignedByName = assignment.getAssignedBy().getFullName();
        this.status = assignment.getStatus().name();
        this.notes = assignment.getNotes();
        this.assignedAt = assignment.getAssignedAt();
        this.completedAt = assignment.getCompletedAt();
    }

    // Getters
    public Long getAssignmentId() { return assignmentId; }
    public Long getComplaintId() { return complaintId; }
    public String getComplaintTitle() { return complaintTitle; }
    public String getComplaintDescription() { return complaintDescription; }
    public String getCategoryName() { return categoryName; }
    public String getLocation() { return location; }
    public String getEvidenceImageData() { return evidenceImageData; }
    public String getEvidenceFileName() { return evidenceFileName; }
    public String getEvidenceContentType() { return evidenceContentType; }
    public String getVendorName() { return vendorName; }
    public String getAssignedByName() { return assignedByName; }
    public String getStatus() { return status; }
    public String getNotes() { return notes; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
}

package com.project.Complaint.system.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ComplaintResponse {

    private Long complaintId;
    private String title;
    private String description;
    private String categoryName;
    private String location;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String status;
    private String priority;
    private Integer severityScore;
    private String evidenceImageData;
    private String evidenceFileName;
    private String evidenceContentType;
    private String citizenName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructor
    public ComplaintResponse(Complaint complaint) {
        this.complaintId = complaint.getComplaintId();
        this.title = complaint.getTitle();
        this.description = complaint.getDescription();
        this.categoryName = complaint.getCategory() != null ? complaint.getCategory().getName() : null;
        this.location = complaint.getLocation();
        this.latitude = complaint.getLatitude();
        this.longitude = complaint.getLongitude();
        this.status = complaint.getStatus().name();
        this.priority = complaint.getPriority() != null ? complaint.getPriority().name() : "MEDIUM";
        this.severityScore = complaint.getSeverityScore();
        this.evidenceImageData = complaint.getEvidenceImageData();
        this.evidenceFileName = complaint.getEvidenceFileName();
        this.evidenceContentType = complaint.getEvidenceContentType();
        this.citizenName = complaint.getCitizen().getFullName();
        this.createdAt = complaint.getCreatedAt();
        this.updatedAt = complaint.getUpdatedAt();
    }

    // Getters
    public Long getComplaintId() { return complaintId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCategoryName() { return categoryName; }
    public String getLocation() { return location; }
    public BigDecimal getLatitude() { return latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public String getStatus() { return status; }
    public String getPriority() { return priority; }
    public Integer getSeverityScore() { return severityScore; }
    public String getEvidenceImageData() { return evidenceImageData; }
    public String getEvidenceFileName() { return evidenceFileName; }
    public String getEvidenceContentType() { return evidenceContentType; }
    public String getCitizenName() { return citizenName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}

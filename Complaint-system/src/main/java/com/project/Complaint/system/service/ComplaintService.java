package com.project.Complaint.system.service;

import com.project.Complaint.system.model.*;
import com.project.Complaint.system.repository.CategoryRepository;
import com.project.Complaint.system.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    // Create complaint
    public ComplaintResponse createComplaint(CreateComplaintRequest request, User citizen) {
        // Find category
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Create complaint
        Complaint complaint = new Complaint();
        complaint.setCitizen(citizen);
        complaint.setCategory(category);
        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setLocation(request.getLocation());
        complaint.setEvidenceImageData(request.getEvidenceImageData());
        complaint.setEvidenceFileName(request.getEvidenceFileName());
        complaint.setEvidenceContentType(request.getEvidenceContentType());

        if (request.getLatitude() != null && request.getLongitude() != null) {
            complaint.setLatitude(BigDecimal.valueOf(request.getLatitude()));
            complaint.setLongitude(BigDecimal.valueOf(request.getLongitude()));
        }

        complaint.setStatus(ComplaintStatus.CREATED);
        complaint.setSeverityScore(category.getBaseSeverityWeight());

        Complaint saved = complaintRepository.save(complaint);
        return new ComplaintResponse(saved);
    }

    // Get complaint by ID
    public ComplaintResponse getComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        return new ComplaintResponse(complaint);
    }

    // Get complaints by citizen
    public List<ComplaintResponse> getComplaintsByCitizen(User citizen) {
        List<Complaint> complaints = complaintRepository.findByCitizen(citizen);
        return complaints.stream()
                .map(ComplaintResponse::new)
                .collect(Collectors.toList());
    }

    // Get all complaints (for officers)
    public Page<ComplaintResponse> getAllComplaints(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Complaint> complaints = complaintRepository.findAll(pageable);
        return complaints.map(ComplaintResponse::new);
    }

    // Get complaints by status
    public Page<ComplaintResponse> getComplaintsByStatus(ComplaintStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("severityScore").descending());
        Page<Complaint> complaints = complaintRepository.findByStatus(status, pageable);
        return complaints.map(ComplaintResponse::new);
    }

    // Update complaint status
    public ComplaintResponse updateStatus(Long complaintId, ComplaintStatus newStatus, User officer) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        // Validate status transition (basic validation)
        complaint.setStatus(newStatus);

        Complaint updated = complaintRepository.save(complaint);
        return new ComplaintResponse(updated);
    }
}

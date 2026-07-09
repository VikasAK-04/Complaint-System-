package com.project.Complaint.system.service;

import com.project.Complaint.system.model.*;
import com.project.Complaint.system.repository.AssignmentRepository;
import com.project.Complaint.system.repository.ComplaintRepository;
import com.project.Complaint.system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AssignmentService {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private UserRepository userRepository;

    // Assign complaint to vendor
    public AssignmentResponse assignToVendor(AssignmentRequest request, User officer) {
        // Find complaint
        Complaint complaint = complaintRepository.findById(request.getComplaintId())
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        // Find vendor
        User vendor = userRepository.findById(request.getVendorId())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));

        // Verify vendor role
        if (vendor.getRole() != Role.VENDOR) {
            throw new RuntimeException("User is not a vendor");
        }

        // Check if already assigned
        assignmentRepository.findByComplaint_ComplaintId(complaint.getComplaintId())
                .ifPresent(a -> {
                    throw new RuntimeException("Complaint already assigned");
                });

        // Create assignment
        Assignment assignment = new Assignment(complaint, vendor, officer);
        assignment.setNotes(request.getNotes());
        assignment.setStatus(AssignmentStatus.ASSIGNED);

        // Update complaint status
        complaint.setStatus(ComplaintStatus.ASSIGNED);
        complaintRepository.save(complaint);

        Assignment saved = assignmentRepository.save(assignment);
        return new AssignmentResponse(saved);
    }

    // Get assignments for vendor
    public List<AssignmentResponse> getVendorAssignments(User vendor) {
        List<Assignment> assignments = assignmentRepository.findByVendor(vendor);
        return assignments.stream()
                .map(AssignmentResponse::new)
                .collect(Collectors.toList());
    }

    // Get assignments by status for vendor
    public List<AssignmentResponse> getVendorAssignmentsByStatus(User vendor, AssignmentStatus status) {
        List<Assignment> assignments = assignmentRepository.findByVendorAndStatus(vendor, status);
        return assignments.stream()
                .map(AssignmentResponse::new)
                .collect(Collectors.toList());
    }

    // Update assignment status (vendor updates progress)
    public AssignmentResponse updateAssignmentStatus(Long assignmentId, UpdateStatusRequest request, User vendor) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        // Verify vendor owns this assignment
        if (!assignment.getVendor().getUserId().equals(vendor.getUserId())) {
            throw new RuntimeException("You are not assigned to this complaint");
        }

        AssignmentStatus newStatus = AssignmentStatus.valueOf(request.getStatus().toUpperCase());
        assignment.setStatus(newStatus);
        assignment.setNotes(request.getNotes());

        // Update complaint status based on assignment status
        Complaint complaint = assignment.getComplaint();
        if (newStatus == AssignmentStatus.ASSIGNED) {
            complaint.setStatus(ComplaintStatus.ASSIGNED);
            assignment.setCompletedAt(null);
        } else if (newStatus == AssignmentStatus.IN_PROGRESS) {
            complaint.setStatus(ComplaintStatus.IN_PROGRESS);
            assignment.setCompletedAt(null);
        } else if (newStatus == AssignmentStatus.COMPLETED) {
            complaint.setStatus(ComplaintStatus.RESOLVED);
            assignment.setCompletedAt(LocalDateTime.now());
        } else if (newStatus == AssignmentStatus.VERIFIED) {
            complaint.setStatus(ComplaintStatus.VERIFIED);
            assignment.setCompletedAt(null);
        }

        complaintRepository.save(complaint);
        Assignment updated = assignmentRepository.save(assignment);

        return new AssignmentResponse(updated);
    }

    // Get all assignments (for admin/officer)
    public List<AssignmentResponse> getAllAssignments() {
        List<Assignment> assignments = assignmentRepository.findAll();
        return assignments.stream()
                .map(AssignmentResponse::new)
                .collect(Collectors.toList());
    }
}

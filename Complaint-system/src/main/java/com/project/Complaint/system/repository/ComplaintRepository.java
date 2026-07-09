package com.project.Complaint.system.repository;

import com.project.Complaint.system.model.Complaint;
import com.project.Complaint.system.model.ComplaintStatus;
import com.project.Complaint.system.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    // Find complaints by citizen
    List<Complaint> findByCitizen(User citizen);

    // Find complaints by status
    List<Complaint> findByStatus(ComplaintStatus status);

    // Find all with pagination
    Page<Complaint> findAll(Pageable pageable);

    // Find by status with pagination
    Page<Complaint> findByStatus(ComplaintStatus status, Pageable pageable);

    // Count by status
    long countByStatus(ComplaintStatus status);

    // ── Representative: area-based queries ──────────────────────────────────

    // Find complaints whose location contains the area keyword (case-insensitive)
    Page<Complaint> findByLocationContainingIgnoreCase(String area, Pageable pageable);

    // Count complaints in area by status (for dashboard stats)
    long countByLocationContainingIgnoreCaseAndStatus(String area, ComplaintStatus status);

    // Count all complaints in area (for total stat card)
    long countByLocationContainingIgnoreCase(String area);
}
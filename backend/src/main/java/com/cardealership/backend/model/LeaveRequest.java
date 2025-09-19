package com.cardealership.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "leave_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveRequest {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    @NotNull
    private User requester;
    
    @Column(name = "start_date", nullable = false)
    @NotNull
    private LocalDate startDate;
    
    @Column(name = "end_date", nullable = false)
    @NotNull
    private LocalDate endDate;
    
    @Column(name = "request_reason", columnDefinition = "TEXT")
    private String requestReason;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private LeaveRequestStatus status = LeaveRequestStatus.PENDING;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approved_by")
    private User approvedBy;
    
    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;
    
    @Column(name = "requested_at", nullable = false)
    @Builder.Default
    private LocalDateTime requestedAt = LocalDateTime.now();
    
    @Column(name = "responded_at")
    private LocalDateTime respondedAt;
    
    @Column(name = "total_days")
    private Integer totalDays;
    
    @PrePersist
    protected void onCreate() {
        if (requestedAt == null) {
            requestedAt = LocalDateTime.now();
        }
        calculateTotalDays();
    }
    
    @PreUpdate
    protected void onUpdate() {
        calculateTotalDays();
    }
    
    private void calculateTotalDays() {
        if (startDate != null && endDate != null) {
            totalDays = (int) (endDate.toEpochDay() - startDate.toEpochDay() + 1);
        }
    }
    
    public enum LeaveRequestStatus {
        PENDING("Na čekanju"),
        APPROVED("Odobreno"),
        DENIED("Odbačeno");
        
        private final String displayName;
        
        LeaveRequestStatus(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
package com.cardealership.backend.service;

import com.cardealership.backend.model.LeaveRequest;
import com.cardealership.backend.model.LeaveRequest.LeaveRequestStatus;
import com.cardealership.backend.model.Role;
import com.cardealership.backend.model.User;
import com.cardealership.backend.repository.LeaveRequestRepository;
import com.cardealership.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class LeaveRequestService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    
    public LeaveRequest createLeaveRequest(LeaveRequest leaveRequest, User requester) {
        leaveRequest.setRequester(requester);
        leaveRequest.setStatus(LeaveRequestStatus.PENDING);
        leaveRequest.setRequestedAt(LocalDateTime.now());
        
        // Validate request
        validateLeaveRequest(leaveRequest);
        
        return leaveRequestRepository.save(leaveRequest);
    }
    
    public Page<LeaveRequest> getLeaveRequestsForUser(User user, Pageable pageable) {
        if (user.getRole() == Role.ADMIN) {
            return leaveRequestRepository.findAllByOrderByRequestedAtDesc(pageable);
        } else if (user.getRole() == Role.REGIONAL_MANAGER && user.getDealership() != null) {
            return leaveRequestRepository.findByRegionId(user.getDealership().getRegion().getId(), pageable);
        } else if (user.getRole() == Role.DEALERSHIP_MANAGER && user.getDealership() != null) {
            return leaveRequestRepository.findByDealershipId(user.getDealership().getId(), pageable);
        } else {
            return leaveRequestRepository.findByRequesterOrderByRequestedAtDesc(user, pageable);
        }
    }
    
    public List<LeaveRequest> getMyLeaveRequests(User user) {
        return leaveRequestRepository.findByRequesterOrderByRequestedAtDesc(user);
    }
    
    public List<LeaveRequest> getPendingRequestsForManager(User manager) {
        if (manager.getRole() == Role.ADMIN) {
            return leaveRequestRepository.findByStatusOrderByRequestedAtDesc(LeaveRequestStatus.PENDING);
        } else if (manager.getRole() == Role.DEALERSHIP_MANAGER && manager.getDealership() != null) {
            return leaveRequestRepository.findPendingRequestsForDealership(manager.getDealership().getId());
        } else {
            return leaveRequestRepository.findPendingRequestsForManager(manager);
        }
    }
    
    public Optional<LeaveRequest> getLeaveRequestById(Long id, User currentUser) {
        Optional<LeaveRequest> requestOpt = leaveRequestRepository.findById(id);
        
        if (requestOpt.isPresent()) {
            LeaveRequest request = requestOpt.get();
            
            // Check if user has permission to view this request
            if (canUserAccessRequest(currentUser, request)) {
                return requestOpt;
            } else {
                throw new AccessDeniedException("You don't have permission to view this leave request");
            }
        }
        
        return Optional.empty();
    }
    
    public LeaveRequest approveLeaveRequest(Long requestId, User approver) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        
        if (!canUserApproveRequest(approver, request)) {
            throw new AccessDeniedException("You don't have permission to approve this leave request");
        }
        
        if (request.getStatus() != LeaveRequestStatus.PENDING) {
            throw new RuntimeException("Leave request is not in pending status");
        }
        
        request.setStatus(LeaveRequestStatus.APPROVED);
        request.setApprovedBy(approver);
        request.setRespondedAt(LocalDateTime.now());
        
        // Update user's used leave days
        User requester = request.getRequester();
        requester.setUsedLeaveDays(requester.getUsedLeaveDays() + request.getTotalDays());
        userRepository.save(requester);
        
        return leaveRequestRepository.save(request);
    }
    
    public LeaveRequest denyLeaveRequest(Long requestId, String rejectionReason, User approver) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        
        if (!canUserApproveRequest(approver, request)) {
            throw new AccessDeniedException("You don't have permission to deny this leave request");
        }
        
        if (request.getStatus() != LeaveRequestStatus.PENDING) {
            throw new RuntimeException("Leave request is not in pending status");
        }
        
        request.setStatus(LeaveRequestStatus.DENIED);
        request.setApprovedBy(approver);
        request.setRejectionReason(rejectionReason);
        request.setRespondedAt(LocalDateTime.now());
        
        return leaveRequestRepository.save(request);
    }
    
    public Integer getRemainingLeaveDays(User user) {
        return user.getRemainingLeaveDays();
    }
    
    public Integer getUsedLeaveDaysThisYear(User user) {
        int currentYear = Year.now().getValue();
        Integer usedDays = leaveRequestRepository.getTotalApprovedDaysForYear(user, currentYear);
        return usedDays != null ? usedDays : 0;
    }
    
    private void validateLeaveRequest(LeaveRequest request) {
        // Check if start date is before end date
        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new RuntimeException("Start date cannot be after end date");
        }
        
        // Check if dates are in the future
        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Leave request cannot be for past dates");
        }
        
        // Check for overlapping approved requests
        List<LeaveRequest> overlapping = leaveRequestRepository.findOverlappingApprovedRequests(
                request.getRequester(), request.getStartDate(), request.getEndDate());
        
        if (!overlapping.isEmpty()) {
            throw new RuntimeException("You already have approved leave for this period");
        }
        
        // Check if user has enough leave days
        int requestedDays = request.getTotalDays();
        int remainingDays = request.getRequester().getRemainingLeaveDays();
        
        if (requestedDays > remainingDays) {
            throw new RuntimeException("Not enough leave days remaining. You have " + remainingDays + " days left.");
        }
    }
    
    private boolean canUserAccessRequest(User user, LeaveRequest request) {
        // User can see their own requests
        if (request.getRequester().getId().equals(user.getId())) {
            return true;
        }
        
        // Admin can see all requests
        if (user.getRole() == Role.ADMIN) {
            return true;
        }
        
        // Regional managers can see requests from their region
        if (user.getRole() == Role.REGIONAL_MANAGER && user.getDealership() != null) {
            return request.getRequester().getDealership() != null &&
                   request.getRequester().getDealership().getRegion().getId()
                           .equals(user.getDealership().getRegion().getId());
        }
        
        // Dealership managers can see requests from their dealership
        if (user.getRole() == Role.DEALERSHIP_MANAGER && user.getDealership() != null) {
            return request.getRequester().getDealership() != null &&
                   request.getRequester().getDealership().getId()
                           .equals(user.getDealership().getId());
        }
        
        // Direct managers can see their subordinates' requests
        return request.getRequester().getManager() != null &&
               request.getRequester().getManager().getId().equals(user.getId());
    }
    
    private boolean canUserApproveRequest(User user, LeaveRequest request) {
        // Admin can approve all requests
        if (user.getRole() == Role.ADMIN) {
            return true;
        }
        
        // Regional managers can approve requests from their region
        if (user.getRole() == Role.REGIONAL_MANAGER && user.getDealership() != null) {
            return request.getRequester().getDealership() != null &&
                   request.getRequester().getDealership().getRegion().getId()
                           .equals(user.getDealership().getRegion().getId());
        }
        
        // Dealership managers can approve requests from their dealership
        if (user.getRole() == Role.DEALERSHIP_MANAGER && user.getDealership() != null) {
            return request.getRequester().getDealership() != null &&
                   request.getRequester().getDealership().getId()
                           .equals(user.getDealership().getId());
        }
        
        // Direct managers can approve their subordinates' requests
        return request.getRequester().getManager() != null &&
               request.getRequester().getManager().getId().equals(user.getId());
    }
}
package com.cardealership.backend.controller;

import com.cardealership.backend.dto.CreateLeaveRequestDto;
import com.cardealership.backend.dto.LeaveRequestDto;
import com.cardealership.backend.dto.LeaveRequestResponseDto;
import com.cardealership.backend.mapper.LeaveRequestMapper;
import com.cardealership.backend.model.LeaveRequest;
import com.cardealership.backend.model.User;
import com.cardealership.backend.service.LeaveRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leave-requests")
@RequiredArgsConstructor
@Tag(name = "Leave Request", description = "Leave request management operations")
@SecurityRequirement(name = "Bearer Authentication")
public class LeaveRequestController {
    
    private final LeaveRequestService leaveRequestService;
    private final LeaveRequestMapper leaveRequestMapper;
    
    @PostMapping
    @Operation(summary = "Create a new leave request")
    public ResponseEntity<LeaveRequestDto> createLeaveRequest(
            @Valid @RequestBody CreateLeaveRequestDto createDto,
            @AuthenticationPrincipal User currentUser) {
        
        LeaveRequest leaveRequest = leaveRequestMapper.toEntity(createDto);
        LeaveRequest savedRequest = leaveRequestService.createLeaveRequest(leaveRequest, currentUser);
        
        return ResponseEntity.ok(leaveRequestMapper.toDto(savedRequest));
    }
    
    @GetMapping
    @Operation(summary = "Get leave requests based on user role")
    public ResponseEntity<Page<LeaveRequestDto>> getLeaveRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User currentUser) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<LeaveRequest> leaveRequests = leaveRequestService.getLeaveRequestsForUser(currentUser, pageable);
        
        Page<LeaveRequestDto> dtoPage = leaveRequests.map(leaveRequestMapper::toDto);
        return ResponseEntity.ok(dtoPage);
    }
    
    @GetMapping("/my-requests")
    @Operation(summary = "Get current user's leave requests")
    public ResponseEntity<List<LeaveRequestDto>> getMyLeaveRequests(
            @AuthenticationPrincipal User currentUser) {
        
        List<LeaveRequest> myRequests = leaveRequestService.getMyLeaveRequests(currentUser);
        List<LeaveRequestDto> dtoList = myRequests.stream()
                .map(leaveRequestMapper::toDto)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtoList);
    }
    
    @GetMapping("/pending")
    @Operation(summary = "Get pending leave requests for manager approval")
    public ResponseEntity<List<LeaveRequestDto>> getPendingRequests(
            @AuthenticationPrincipal User currentUser) {
        
        List<LeaveRequest> pendingRequests = leaveRequestService.getPendingRequestsForManager(currentUser);
        List<LeaveRequestDto> dtoList = pendingRequests.stream()
                .map(leaveRequestMapper::toDto)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(dtoList);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get leave request by ID")
    public ResponseEntity<LeaveRequestDto> getLeaveRequestById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        
        return leaveRequestService.getLeaveRequestById(id, currentUser)
                .map(leaveRequestMapper::toDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve a leave request")
    public ResponseEntity<LeaveRequestDto> approveLeaveRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        
        LeaveRequest approvedRequest = leaveRequestService.approveLeaveRequest(id, currentUser);
        return ResponseEntity.ok(leaveRequestMapper.toDto(approvedRequest));
    }
    
    @PutMapping("/{id}/deny")
    @Operation(summary = "Deny a leave request")
    public ResponseEntity<LeaveRequestDto> denyLeaveRequest(
            @PathVariable Long id,
            @Valid @RequestBody LeaveRequestResponseDto responseDto,
            @AuthenticationPrincipal User currentUser) {
        
        LeaveRequest deniedRequest = leaveRequestService.denyLeaveRequest(
                id, responseDto.getRejectionReason(), currentUser);
        return ResponseEntity.ok(leaveRequestMapper.toDto(deniedRequest));
    }
    
    @GetMapping("/leave-summary")
    @Operation(summary = "Get user's leave summary")
    public ResponseEntity<Map<String, Object>> getLeaveSummary(
            @AuthenticationPrincipal User currentUser) {
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalLeaveDays", currentUser.getAnnualLeaveDays());
        summary.put("usedLeaveDays", leaveRequestService.getUsedLeaveDaysThisYear(currentUser));
        summary.put("remainingLeaveDays", leaveRequestService.getRemainingLeaveDays(currentUser));
        
        return ResponseEntity.ok(summary);
    }
}
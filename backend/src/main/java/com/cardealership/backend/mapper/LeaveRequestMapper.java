package com.cardealership.backend.mapper;

import com.cardealership.backend.dto.CreateLeaveRequestDto;
import com.cardealership.backend.dto.LeaveRequestDto;
import com.cardealership.backend.model.LeaveRequest;
import org.springframework.stereotype.Component;

@Component
public class LeaveRequestMapper {
    
    private final UserMapper userMapper;
    
    public LeaveRequestMapper(UserMapper userMapper) {
        this.userMapper = userMapper;
    }
    
    public LeaveRequestDto toDto(LeaveRequest leaveRequest) {
        if (leaveRequest == null) {
            return null;
        }
        
        return LeaveRequestDto.builder()
                .id(leaveRequest.getId())
                .requester(userMapper.toDto(leaveRequest.getRequester()))
                .startDate(leaveRequest.getStartDate())
                .endDate(leaveRequest.getEndDate())
                .requestReason(leaveRequest.getRequestReason())
                .status(leaveRequest.getStatus())
                .approvedBy(leaveRequest.getApprovedBy() != null ? userMapper.toDto(leaveRequest.getApprovedBy()) : null)
                .rejectionReason(leaveRequest.getRejectionReason())
                .requestedAt(leaveRequest.getRequestedAt())
                .respondedAt(leaveRequest.getRespondedAt())
                .totalDays(leaveRequest.getTotalDays())
                .build();
    }
    
    public LeaveRequest toEntity(CreateLeaveRequestDto createDto) {
        if (createDto == null) {
            return null;
        }
        
        return LeaveRequest.builder()
                .startDate(createDto.getStartDate())
                .endDate(createDto.getEndDate())
                .requestReason(createDto.getRequestReason())
                .build();
    }
}
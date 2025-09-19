package com.cardealership.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertDto {
    private String id;
    private String type;
    private String severity;
    private String message;
    private String category;
    private LocalDateTime timestamp;
    private boolean resolved;
}
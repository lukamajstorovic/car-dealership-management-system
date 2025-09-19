package com.cardealership.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemStatsDto {
    private Long totalUsers;
    private Long totalDealerships;
    private Long totalCars;
    private Long activeSessions;
    private Map<String, Integer> roleDistribution;
    private Double systemUptime;
    private Long dailyActiveUsers;
    private Long totalRevenue;
}
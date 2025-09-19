package com.cardealership.backend.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecurityAnalysisDto {
    private long totalLogins;
    private long successfulLogins;
    private long failedLogins;
    private double successRate;
    
    private long uniqueUsers;
    private long activeUsers;
    private long inactiveUsers;
    
    private List<TopFailedUser> topFailedUsers;
    private List<SuspiciousIP> suspiciousIPs;
    private List<LoginTrend> loginTrends;
    
    private Map<String, Long> failureReasons;
    private Map<String, Long> deviceTypes;
    private Map<String, Long> hourlyDistribution;
    
    private LocalDateTime analysisTime;
    private String analysisPeriod;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopFailedUser {
        private String username;
        private long failedAttempts;
        private LocalDateTime lastFailedAttempt;
        private List<String> ipAddresses;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SuspiciousIP {
        private String ipAddress;
        private long failedAttempts;
        private List<String> usernames;
        private LocalDateTime firstAttempt;
        private LocalDateTime lastAttempt;
        private String location; // Could be added with IP geolocation service
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginTrend {
        private LocalDateTime time;
        private long successfulLogins;
        private long failedLogins;
        private String period; // hourly, daily, etc.
    }
}
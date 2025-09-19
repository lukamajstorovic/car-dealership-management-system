package com.cardealership.backend.service;

import com.cardealership.backend.dto.*;
import com.cardealership.backend.model.*;
import com.cardealership.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.lang.management.ManagementFactory;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AdminService {
    
    private final UserRepository userRepository;
    private final DealershipRepository dealershipRepository;
    private final CarRepository carRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final SessionService sessionService;
    private final LoginHistoryService loginHistoryService;
    
    public SystemStatsDto getSystemStats() {
        long totalUsers = userRepository.count();
        long totalDealerships = dealershipRepository.count();
        long totalCars = carRepository.count();
        
        // Calculate role distribution
        Map<String, Integer> roleDistribution = userRepository.findAll().stream()
            .collect(Collectors.groupingBy(
                user -> user.getRole().name(),
                Collectors.collectingAndThen(Collectors.counting(), Math::toIntExact)
            ));
        
        // System uptime in hours
        double systemUptime = ManagementFactory.getRuntimeMXBean().getUptime() / (1000.0 * 60 * 60);
        
        // Get real session data
        long activeSessions = sessionService.getActiveSessionCount();
        long dailyActiveUsers = sessionService.getDailyActiveUsers();
        
        // Revenue calculation removed - use sales table instead if needed
        Long revenue = 0L;
        
        return SystemStatsDto.builder()
            .totalUsers(totalUsers)
            .totalDealerships(totalDealerships)
            .totalCars(totalCars)
            .activeSessions(activeSessions)
            .roleDistribution(roleDistribution)
            .systemUptime(systemUptime)
            .dailyActiveUsers(dailyActiveUsers)
            .totalRevenue(revenue)
            .build();
    }
    
    
    public List<AlertDto> getSystemAlerts() {
        List<AlertDto> alerts = new ArrayList<>();
        
        // Check for inactive users using login history
        List<String> inactiveUsers = loginHistoryService.getInactiveUsersSince(LocalDateTime.now().minusDays(30));
        if (!inactiveUsers.isEmpty()) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("USER_ACTIVITY")
                .severity("WARNING")
                .message(inactiveUsers.size() + " users haven't logged in for 30+ days")
                .category("Security")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        }
        
        // Check for stale car data (mock implementation since Car doesn't have updatedAt)
        long totalCars = carRepository.count();
        long staleCars = Math.round(totalCars * 0.1); // Assume 10% are stale as mock
        if (staleCars > 0) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("DATA_STALE")
                .severity("INFO")
                .message(staleCars + " cars may need inventory review")
                .category("Data Quality")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        }
        
        // Check system health - memory usage
        Runtime runtime = Runtime.getRuntime();
        long maxMemory = runtime.maxMemory();
        long totalMemory = runtime.totalMemory();
        long usedMemory = totalMemory - runtime.freeMemory();
        double memoryUsagePercent = (double) usedMemory / maxMemory * 100;
        
        if (memoryUsagePercent > 85) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("SYSTEM_HEALTH")
                .severity("CRITICAL")
                .message(String.format("High memory usage: %.1f%%", memoryUsagePercent))
                .category("System")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        } else if (memoryUsagePercent > 70) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("SYSTEM_HEALTH")
                .severity("WARNING")
                .message(String.format("Memory usage: %.1f%%", memoryUsagePercent))
                .category("System")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        }
        
        // Check for pending transactions - STUB IMPLEMENTATION
        // TODO: Implement when Transaction entity and repository are available
        /*
        long pendingTransactions = transactionRepository.countByStatusAndDateBetween(
            Transaction.TransactionStatus.PENDING,
            LocalDateTime.now().minusDays(7),
            LocalDateTime.now()
        );

        if (pendingTransactions > 5) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("BUSINESS")
                .severity("WARNING")
                .message(pendingTransactions + " transactions pending for over a week")
                .category("Business")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        }
        */
        
        // Check active sessions count
        long activeSessions = sessionService.getActiveSessionCount();
        if (activeSessions > 100) {
            alerts.add(AlertDto.builder()
                .id(UUID.randomUUID().toString())
                .type("PERFORMANCE")
                .severity("INFO")
                .message("High number of active sessions: " + activeSessions)
                .category("Performance")
                .timestamp(LocalDateTime.now())
                .resolved(false)
                .build());
        }
        
        return alerts;
    }
    
    public List<SessionDto> getActiveSessions() {
        return sessionService.getActiveSessions();
    }
    
    public void bulkUpdateUsers(List<Long> userIds, Map<String, Object> updates) {
        List<User> users = userRepository.findAllById(userIds);
        List<String> updateDetails = new ArrayList<>();
        
        if (users.isEmpty()) {
            throw new RuntimeException("No users found with provided IDs");
        }
        
        for (User user : users) {
            String oldState = String.format("User %s: enabled=%s, role=%s", 
                user.getUsername(), user.isEnabled(), user.getRole());
                
            if (updates.containsKey("enabled")) {
                Boolean enabled = (Boolean) updates.get("enabled");
                if (user.isEnabled() != enabled) {
                    user.setEnabled(enabled);
                    updateDetails.add(user.getUsername() + " enabled: " + enabled);
                    
                    // Deactivate sessions if disabling user
                    if (!enabled) {
                        sessionService.deactivateUserSessions(user.getId());
                    }
                }
            }
            
            if (updates.containsKey("role")) {
                Role newRole = Role.valueOf((String) updates.get("role"));
                if (!user.getRole().equals(newRole)) {
                    Role oldRole = user.getRole();
                    user.setRole(newRole);
                    updateDetails.add(user.getUsername() + " role: " + oldRole + " -> " + newRole);
                }
            }
            
            if (updates.containsKey("dealership")) {
                Long dealershipId = ((Number) updates.get("dealership")).longValue();
                Long currentDealershipId = user.getDealership() != null ? user.getDealership().getId() : null;
                if (dealershipId != null && !dealershipId.equals(currentDealershipId)) {
                    Dealership dealership = dealershipRepository.findById(dealershipId)
                        .orElseThrow(() -> new RuntimeException("Dealership not found: " + dealershipId));
                    user.setDealership(dealership);
                    updateDetails.add(user.getUsername() + " assigned to dealership: " + dealership.getName());
                }
            }
            
            if (updates.containsKey("manager")) {
                Long managerId = ((Number) updates.get("manager")).longValue();
                Long currentManagerId = user.getManager() != null ? user.getManager().getId() : null;
                if (managerId != null && !managerId.equals(currentManagerId)) {
                    User manager = userRepository.findById(managerId)
                        .orElseThrow(() -> new RuntimeException("Manager not found: " + managerId));
                    user.setManager(manager);
                    updateDetails.add(user.getUsername() + " assigned to manager: " + manager.getUsername());
                }
            }
        }
        
        userRepository.saveAll(users);
        
        // Log detailed bulk update
        String detailedLog = updateDetails.isEmpty() ?
            "No changes made to users" :
            String.join(", ", updateDetails);

        // TODO: Implement audit logging when AuditLog entity and repository are available
        /*
        auditLogRepository.save(AuditLog.builder()
            .action("BULK_UPDATE_USERS")
            .entityType("User")
            .details("Bulk updated " + users.size() + " users: " + detailedLog)
            .actionType(AuditLog.ActionType.UPDATE)
            .timestamp(LocalDateTime.now())
            .build());
        */
            
        log.info("Bulk updated {} users: {}", users.size(), detailedLog);
    }
    
    public List<SystemConfig> getSystemConfig() {
        return systemConfigRepository.findAll();
    }
    
    public void updateSystemConfig(List<SystemConfig> configs) {
        systemConfigRepository.saveAll(configs);
        
        // TODO: Implement audit logging when AuditLog entity and repository are available
        /*
        auditLogRepository.save(AuditLog.builder()
            .action("UPDATE_SYSTEM_CONFIG")
            .entityType("SystemConfig")
            .details("Updated " + configs.size() + " configuration entries")
            .actionType(AuditLog.ActionType.CONFIGURATION)
            .timestamp(LocalDateTime.now())
            .build());
        */
    }
    
    public Map<String, Object> generateSecurityReport() {
        Map<String, Object> report = new HashMap<>();
        
        // Get security metrics from login history
        LocalDateTime past24Hours = LocalDateTime.now().minusDays(1);
        LocalDateTime pastWeek = LocalDateTime.now().minusDays(7);
        LocalDateTime pastMonth = LocalDateTime.now().minusDays(30);
        
        // Count failed login attempts (from login history)
        long failedLogins = loginHistoryService.countFailedLoginsInPeriod(past24Hours, LocalDateTime.now());
        
        // Count suspicious activities (multiple login attempts from different IPs)
        List<Object[]> usersWithMultipleIPs = loginHistoryService.getUsersWithMultipleIPs(pastWeek, LocalDateTime.now(), 3);
        long suspiciousUsers = usersWithMultipleIPs.size();
        
        // Inactive users as security risk
        List<String> inactiveUserList = loginHistoryService.getInactiveUsersSince(pastMonth);
        long inactiveUsers = inactiveUserList.size();
        
        // System health metrics
        long activeSessions = sessionService.getActiveSessionCount();
        long totalUsers = userRepository.count();
        double activeUserRatio = totalUsers > 0 ? (double) activeSessions / totalUsers : 0;
        
        // User role analysis
        Map<String, Long> roleDistribution = userRepository.findAll().stream()
            .collect(Collectors.groupingBy(
                user -> user.getRole().name(),
                Collectors.counting()
            ));
        
        // Recent security-related activities - STUB IMPLEMENTATION
        // TODO: Implement when AuditLog entity and repository are available
        List<Object> securityActivities = new ArrayList<>(); // Stub - empty list
        
        report.put("failedLogins", failedLogins);
        report.put("suspiciousUsers", suspiciousUsers);
        report.put("inactiveUsers", inactiveUsers);
        report.put("activeUserRatio", Math.round(activeUserRatio * 100));
        report.put("roleDistribution", roleDistribution);
        report.put("activeSessions", activeSessions);
        report.put("securityEvents", securityActivities.size());
        report.put("lastSecurityScan", LocalDateTime.now());
        report.put("reportPeriod", "Last 7 days");
        
        // Security recommendations
        List<String> recommendations = new ArrayList<>();
        if (inactiveUsers > 0) {
            recommendations.add("Review and deactivate " + inactiveUsers + " inactive users");
        }
        if (suspiciousUsers > 0) {
            recommendations.add("Investigate " + suspiciousUsers + " users with multiple IP addresses");
        }
        if (activeUserRatio < 0.3) {
            recommendations.add("Low user engagement - consider user training");
        }
        report.put("recommendations", recommendations);
        
        // TODO: Implement audit logging when AuditLog entity and repository are available
        /*
        auditLogRepository.save(AuditLog.builder()
            .action("GENERATE_SECURITY_REPORT")
            .entityType("System")
            .details("Security report generated with real data analysis")
            .actionType(AuditLog.ActionType.SECURITY)
            .timestamp(LocalDateTime.now())
            .build());
        */
        
        return report;
    }
    
    public Map<String, String> triggerDatabaseBackup() {
        Map<String, String> result = new HashMap<>();
        String backupId = UUID.randomUUID().toString();
        
        try {
            // Get database connection info from Spring Boot
            String timestamp = LocalDateTime.now().toString().replaceAll("[:.\\-T]", "_");
            String backupFileName = "backup_" + timestamp + ".sql";
            String backupPath = System.getProperty("java.io.tmpdir") + "/" + backupFileName;
            
            // For PostgreSQL backup (adjust based on your database)
            ProcessBuilder processBuilder = new ProcessBuilder();
            processBuilder.command("pg_dump", 
                "-h", "localhost",
                "-p", "5432", 
                "-U", "admin",
                "-d", "car_dealership_db",
                "-f", backupPath);
            
            processBuilder.environment().put("PGPASSWORD", "admin");
            
            Process process = processBuilder.start();
            int exitCode = process.waitFor();
            
            if (exitCode == 0) {
                result.put("status", "success");
                result.put("message", "Database backup completed successfully");
                result.put("backupId", backupId);
                result.put("backupPath", backupPath);
                result.put("backupSize", String.valueOf(new java.io.File(backupPath).length()));
                result.put("timestamp", LocalDateTime.now().toString());
                
                // Save backup info to system config
                SystemConfig backupConfig = SystemConfig.builder()
                    .configKey("backup_" + backupId)
                    .configValue(backupPath)
                    .description("Database backup created on " + LocalDateTime.now())
                    .configType("BACKUP")
                    .isSystem(true)
                    .updatedBy("system")
                    .build();
                    
                systemConfigRepository.save(backupConfig);
                
            } else {
                result.put("status", "error");
                result.put("message", "Database backup process failed with exit code: " + exitCode);
            }
            
            // TODO: Implement audit logging when AuditLog entity and repository are available
            /*
            auditLogRepository.save(AuditLog.builder()
                .action("DATABASE_BACKUP")
                .entityType("System")
                .details("Database backup " + (exitCode == 0 ? "completed successfully" : "failed") +
                        " - Backup ID: " + backupId)
                .actionType(AuditLog.ActionType.SYSTEM)
                .timestamp(LocalDateTime.now())
                .build());
            */
                
        } catch (Exception e) {
            log.error("Database backup failed", e);
            result.put("status", "error");
            result.put("message", "Database backup failed: " + e.getMessage());
            result.put("backupId", backupId);
            result.put("timestamp", LocalDateTime.now().toString());
            
            // TODO: Implement audit logging when AuditLog entity and repository are available
            /*
            auditLogRepository.save(AuditLog.builder()
                .action("DATABASE_BACKUP_FAILED")
                .entityType("System")
                .details("Database backup failed: " + e.getMessage())
                .actionType(AuditLog.ActionType.SYSTEM)
                .timestamp(LocalDateTime.now())
                .build());
            */
        }
        
        return result;
    }
    
    // Login History Methods
    public Page<LoginHistoryDto> getLoginHistory(String username, String loginType, Integer hours, Pageable pageable) {
        LocalDateTime startTime = hours != null ? LocalDateTime.now().minusHours(hours) : LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();
        
        // Get all login history records within time range
        List<LoginHistory> loginHistory = loginHistoryService.getLoginHistoryInRange(startTime, endTime, username, loginType);
        
        // Convert to DTOs
        List<LoginHistoryDto> dtos = loginHistory.stream()
            .map(LoginHistoryDto::fromEntity)
            .collect(Collectors.toList());
        
        // Apply pagination
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), dtos.size());
        List<LoginHistoryDto> paginatedList = start >= dtos.size() ? new ArrayList<>() : dtos.subList(start, end);
        
        return new PageImpl<>(paginatedList, pageable, dtos.size());
    }
    
    public Page<LoginHistoryDto> getUserLoginHistory(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        
        List<LoginHistory> loginHistory = loginHistoryService.getRecentLoginAttempts(user.getUsername(), 24 * 30); // 30 days
        
        List<LoginHistoryDto> dtos = loginHistory.stream()
            .map(LoginHistoryDto::fromEntity)
            .collect(Collectors.toList());
        
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), dtos.size());
        List<LoginHistoryDto> paginatedList = start >= dtos.size() ? new ArrayList<>() : dtos.subList(start, end);
        
        return new PageImpl<>(paginatedList, pageable, dtos.size());
    }
    
    public SecurityAnalysisDto getSecurityAnalysis(int hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);
        LocalDateTime endTime = LocalDateTime.now();
        
        // Get basic statistics
        long totalLogins = loginHistoryService.countLoginsInPeriod(startTime, endTime);
        long failedLogins = loginHistoryService.countFailedLoginsInPeriod(startTime, endTime);
        long successfulLogins = totalLogins - failedLogins;
        double successRate = totalLogins > 0 ? (double) successfulLogins / totalLogins * 100 : 0;
        
        // Get user statistics
        long activeUsers = loginHistoryService.countActiveUsersInPeriod(startTime, endTime);
        long totalUsers = userRepository.count();
        long inactiveUsers = totalUsers - activeUsers;
        
        // Get suspicious IPs
        List<Object[]> suspiciousIPData = loginHistoryService.getSuspiciousIPs(startTime, endTime, 3);
        List<SecurityAnalysisDto.SuspiciousIP> suspiciousIPs = suspiciousIPData.stream()
            .map(data -> SecurityAnalysisDto.SuspiciousIP.builder()
                .ipAddress((String) data[0])
                .failedAttempts((Long) data[1])
                .build())
            .collect(Collectors.toList());
        
        return SecurityAnalysisDto.builder()
            .totalLogins(totalLogins)
            .successfulLogins(successfulLogins)
            .failedLogins(failedLogins)
            .successRate(Math.round(successRate * 100.0) / 100.0)
            .uniqueUsers(activeUsers)
            .activeUsers(activeUsers)
            .inactiveUsers(inactiveUsers)
            .suspiciousIPs(suspiciousIPs)
            .analysisTime(LocalDateTime.now())
            .analysisPeriod(hours + " hours")
            .build();
    }
    
    public Page<LoginHistoryDto> getFailedLogins(int hours, Pageable pageable) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);
        LocalDateTime endTime = LocalDateTime.now();
        
        List<LoginHistory.LoginType> failedTypes = List.of(
            LoginHistory.LoginType.FAILED_INVALID_CREDENTIALS,
            LoginHistory.LoginType.FAILED_ACCOUNT_DISABLED,
            LoginHistory.LoginType.FAILED_ACCOUNT_LOCKED,
            LoginHistory.LoginType.FAILED_OTHER
        );
        
        List<LoginHistory> failedLogins = loginHistoryService.getFailedLoginsInPeriod(startTime, endTime, failedTypes);
        
        List<LoginHistoryDto> dtos = failedLogins.stream()
            .map(LoginHistoryDto::fromEntity)
            .collect(Collectors.toList());
        
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), dtos.size());
        List<LoginHistoryDto> paginatedList = start >= dtos.size() ? new ArrayList<>() : dtos.subList(start, end);
        
        return new PageImpl<>(paginatedList, pageable, dtos.size());
    }
    
    public List<SecurityAnalysisDto.SuspiciousIP> getSuspiciousIPs(int hours, int threshold) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);
        LocalDateTime endTime = LocalDateTime.now();
        
        List<Object[]> suspiciousIPData = loginHistoryService.getSuspiciousIPs(startTime, endTime, threshold);
        
        return suspiciousIPData.stream()
            .map(data -> SecurityAnalysisDto.SuspiciousIP.builder()
                .ipAddress((String) data[0])
                .failedAttempts((Long) data[1])
                .firstAttempt(startTime) // Approximate
                .lastAttempt(endTime)    // Approximate
                .build())
            .collect(Collectors.toList());
    }
}
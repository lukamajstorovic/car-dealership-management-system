package com.cardealership.backend.service;

import com.cardealership.backend.model.LoginHistory;
import com.cardealership.backend.model.User;
import com.cardealership.backend.repository.LoginHistoryRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class LoginHistoryService {
    
    private final LoginHistoryRepository loginHistoryRepository;
    
    public void recordSuccessfulLogin(User user, String sessionId) {
        recordLoginAttempt(user.getUsername(), LoginHistory.LoginType.SUCCESS, null, sessionId, user);
        log.debug("Recorded successful login for user: {}", user.getUsername());
    }
    
    public void recordFailedLogin(String username, LoginHistory.LoginType loginType, String failureReason) {
        recordLoginAttempt(username, loginType, failureReason, null, null);
        log.warn("Recorded failed login attempt for user: {} - {}", username, failureReason);
    }
    
    private void recordLoginAttempt(String username, LoginHistory.LoginType loginType, 
                                  String failureReason, String sessionId, User user) {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        String ipAddress = "unknown";
        String userAgent = "unknown";
        
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            
            // Debug: Log all relevant headers for troubleshooting
            log.warn("DEBUG - Request headers - X-Forwarded-For: {}, CF-Connecting-IP: {}, X-Real-IP: {}, Remote-Addr: {}", 
                request.getHeader("X-Forwarded-For"),
                request.getHeader("CF-Connecting-IP"), 
                request.getHeader("X-Real-IP"),
                request.getRemoteAddr());
            
            ipAddress = getClientIpAddress(request);
            userAgent = request.getHeader("User-Agent");
            log.warn("DEBUG - Final IP address extracted: {} for user: {}", ipAddress, username);
        }
        
        LoginHistory loginHistory = LoginHistory.builder()
            .user(user)
            .username(username)
            .loginType(loginType)
            .ipAddress(ipAddress)
            .userAgent(userAgent)
            .failureReason(failureReason)
            .loginTime(LocalDateTime.now())
            .sessionId(sessionId)
            .build();
        
        loginHistoryRepository.save(loginHistory);
    }
    
    public Optional<LoginHistory> getLastSuccessfulLogin(String username) {
        return loginHistoryRepository.findTopByUsernameAndLoginTypeOrderByLoginTimeDesc(
            username, LoginHistory.LoginType.SUCCESS);
    }
    
    public List<LoginHistory> getRecentLoginAttempts(String username, int hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);
        LocalDateTime endTime = LocalDateTime.now();
        return loginHistoryRepository.findByUsernameAndLoginTimeBetweenOrderByLoginTimeDesc(
            username, startTime, endTime);
    }
    
    public long countFailedLoginsInPeriod(LocalDateTime startTime, LocalDateTime endTime) {
        List<LoginHistory.LoginType> failedTypes = List.of(
            LoginHistory.LoginType.FAILED_INVALID_CREDENTIALS,
            LoginHistory.LoginType.FAILED_ACCOUNT_DISABLED,
            LoginHistory.LoginType.FAILED_ACCOUNT_LOCKED,
            LoginHistory.LoginType.FAILED_ACCOUNT_EXPIRED,
            LoginHistory.LoginType.FAILED_CREDENTIALS_EXPIRED,
            LoginHistory.LoginType.FAILED_OTHER
        );
        return loginHistoryRepository.countByLoginTypeInAndLoginTimeBetween(failedTypes, startTime, endTime);
    }
    
    public List<Object[]> getUsersWithMultipleIPs(LocalDateTime startTime, LocalDateTime endTime, int threshold) {
        return loginHistoryRepository.findUsersWithMultipleIPs(startTime, endTime, threshold);
    }
    
    public List<Object[]> getSuspiciousIPs(LocalDateTime startTime, LocalDateTime endTime, int threshold) {
        List<LoginHistory.LoginType> failedTypes = List.of(
            LoginHistory.LoginType.FAILED_INVALID_CREDENTIALS,
            LoginHistory.LoginType.FAILED_ACCOUNT_DISABLED,
            LoginHistory.LoginType.FAILED_ACCOUNT_LOCKED,
            LoginHistory.LoginType.FAILED_OTHER
        );
        return loginHistoryRepository.findSuspiciousIPs(failedTypes, startTime, endTime, threshold);
    }
    
    public long countActiveUsersInPeriod(LocalDateTime startTime, LocalDateTime endTime) {
        return loginHistoryRepository.countActiveUsersInPeriod(startTime, endTime);
    }
    
    public List<String> getInactiveUsersSince(LocalDateTime cutoffTime) {
        return loginHistoryRepository.findInactiveUsersSince(cutoffTime);
    }
    
    // Clean up old login history records periodically (keep last 90 days)
    @Scheduled(cron = "0 0 2 * * ?") // Run at 2 AM daily
    public void cleanupOldLoginHistory() {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(90);
        List<LoginHistory> oldRecords = loginHistoryRepository.findByLoginTimeBefore(cutoffDate);
        
        if (!oldRecords.isEmpty()) {
            loginHistoryRepository.deleteAll(oldRecords);
            log.info("Cleaned up {} old login history records", oldRecords.size());
        }
    }
    
    // Check for brute force attacks
    public boolean isBruteForceAttack(String username, int minutes, int maxAttempts) {
        LocalDateTime startTime = LocalDateTime.now().minusMinutes(minutes);
        LocalDateTime endTime = LocalDateTime.now();
        
        List<LoginHistory.LoginType> failedTypes = List.of(
            LoginHistory.LoginType.FAILED_INVALID_CREDENTIALS,
            LoginHistory.LoginType.FAILED_OTHER
        );
        
        long failedAttempts = loginHistoryRepository.countByLoginTypeInAndLoginTimeBetween(failedTypes, startTime, endTime);
        return failedAttempts >= maxAttempts;
    }
    
    // Additional methods for AdminService
    public List<LoginHistory> getLoginHistoryInRange(LocalDateTime startTime, LocalDateTime endTime, 
                                                     String username, String loginType) {
        if (username != null && loginType != null) {
            LoginHistory.LoginType type = LoginHistory.LoginType.valueOf(loginType);
            return loginHistoryRepository.findByUsernameAndLoginTypeAndLoginTimeBetweenOrderByLoginTimeDesc(
                username, type, startTime, endTime);
        } else if (username != null) {
            return loginHistoryRepository.findByUsernameAndLoginTimeBetweenOrderByLoginTimeDesc(
                username, startTime, endTime);
        } else if (loginType != null) {
            LoginHistory.LoginType type = LoginHistory.LoginType.valueOf(loginType);
            return loginHistoryRepository.findByLoginTypeAndLoginTimeBetweenOrderByLoginTimeDesc(
                type, startTime, endTime);
        } else {
            return loginHistoryRepository.findByLoginTimeBetweenOrderByLoginTimeDesc(startTime, endTime);
        }
    }
    
    public long countLoginsInPeriod(LocalDateTime startTime, LocalDateTime endTime) {
        return loginHistoryRepository.countByLoginTimeBetween(startTime, endTime);
    }
    
    public List<LoginHistory> getFailedLoginsInPeriod(LocalDateTime startTime, LocalDateTime endTime, 
                                                      List<LoginHistory.LoginType> failedTypes) {
        return loginHistoryRepository.findByLoginTypeInAndLoginTimeBetween(failedTypes, startTime, endTime);
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
        // Check various proxy headers in order of preference
        String[] headerNames = {
            "CF-Connecting-IP",     // Cloudflare
            "True-Client-IP",       // Akamai and Cloudflare
            "X-Forwarded-For",      // Standard proxy header
            "X-Real-IP",            // Nginx proxy
            "X-Cluster-Client-IP",  // Cluster environments
            "X-Forwarded",          // Less common
            "Forwarded-For",        // Less common
            "Forwarded"             // RFC 7239
        };
        
        for (String headerName : headerNames) {
            String ipAddress = request.getHeader(headerName);
            if (ipAddress != null && !ipAddress.isEmpty() && !"unknown".equalsIgnoreCase(ipAddress)) {
                // X-Forwarded-For can contain multiple IPs, get the first one
                if ("X-Forwarded-For".equals(headerName) && ipAddress.contains(",")) {
                    ipAddress = ipAddress.split(",")[0].trim();
                }
                // Validate IP format (basic check)
                if (isValidIpAddress(ipAddress)) {
                    return ipAddress;
                }
            }
        }
        
        // Fallback to remote address
        String remoteAddr = request.getRemoteAddr();
        return remoteAddr != null ? remoteAddr : "unknown";
    }
    
    private boolean isValidIpAddress(String ip) {
        if (ip == null || ip.isEmpty()) {
            return false;
        }
        
        // Basic validation - check if it's not a placeholder value
        String lowerIp = ip.toLowerCase();
        
        // Skip only "unknown" placeholder values
        if (lowerIp.equals("unknown")) {
            return false;
        }
        
        // Allow localhost addresses for development/testing
        // In production, you might want to filter these out
        
        // Validate IPv4 and IPv6 format
        return ip.matches("^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$") ||  // IPv4
               ip.matches("^(?:[0-9a-fA-F]{0,4}:){1,7}[0-9a-fA-F]{0,4}$") || // IPv6 simplified
               ip.equals("::1") || // IPv6 localhost short form
               ip.equals("0:0:0:0:0:0:0:1"); // IPv6 localhost full form
    }
}
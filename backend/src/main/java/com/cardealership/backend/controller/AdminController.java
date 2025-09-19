package com.cardealership.backend.controller;

import com.cardealership.backend.dto.SystemStatsDto;
import com.cardealership.backend.dto.AlertDto;
import com.cardealership.backend.dto.SessionDto;
import com.cardealership.backend.dto.LoginHistoryDto;
import com.cardealership.backend.dto.SecurityAnalysisDto;
import com.cardealership.backend.service.AdminService;
import com.cardealership.backend.model.SystemConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    
    private final AdminService adminService;
    
    @GetMapping("/stats")
    public ResponseEntity<SystemStatsDto> getSystemStats() {
        return ResponseEntity.ok(adminService.getSystemStats());
    }
    
    
    @GetMapping("/alerts")
    public ResponseEntity<List<AlertDto>> getSystemAlerts() {
        return ResponseEntity.ok(adminService.getSystemAlerts());
    }
    
    @GetMapping("/sessions")
    public ResponseEntity<List<SessionDto>> getActiveSessions() {
        return ResponseEntity.ok(adminService.getActiveSessions());
    }
    
    @PatchMapping("/users/bulk")
    public ResponseEntity<Void> bulkUpdateUsers(
            @RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        List<Long> userIds = (List<Long>) request.get("userIds");
        @SuppressWarnings("unchecked")
        Map<String, Object> updates = (Map<String, Object>) request.get("updates");
        
        adminService.bulkUpdateUsers(userIds, updates);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/config")
    public ResponseEntity<List<SystemConfig>> getSystemConfig() {
        return ResponseEntity.ok(adminService.getSystemConfig());
    }
    
    @PutMapping("/config")
    public ResponseEntity<Void> updateSystemConfig(@RequestBody List<SystemConfig> configs) {
        adminService.updateSystemConfig(configs);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/security/report")
    public ResponseEntity<Map<String, Object>> generateSecurityReport() {
        return ResponseEntity.ok(adminService.generateSecurityReport());
    }
    
    @PostMapping("/backup")
    public ResponseEntity<Map<String, String>> triggerDatabaseBackup() {
        return ResponseEntity.ok(adminService.triggerDatabaseBackup());
    }
    
    // Login History Endpoints
    @GetMapping("/login-history")
    public ResponseEntity<Page<LoginHistoryDto>> getLoginHistory(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String loginType,
            @RequestParam(required = false) Integer hours,
            Pageable pageable) {
        return ResponseEntity.ok(adminService.getLoginHistory(username, loginType, hours, pageable));
    }
    
    @GetMapping("/login-history/{userId}")
    public ResponseEntity<Page<LoginHistoryDto>> getUserLoginHistory(
            @PathVariable Long userId, 
            Pageable pageable) {
        return ResponseEntity.ok(adminService.getUserLoginHistory(userId, pageable));
    }
    
    @GetMapping("/security/analysis")
    public ResponseEntity<SecurityAnalysisDto> getSecurityAnalysis(
            @RequestParam(defaultValue = "24") int hours) {
        return ResponseEntity.ok(adminService.getSecurityAnalysis(hours));
    }
    
    @GetMapping("/security/failed-logins")
    public ResponseEntity<Page<LoginHistoryDto>> getFailedLogins(
            @RequestParam(defaultValue = "24") int hours,
            Pageable pageable) {
        return ResponseEntity.ok(adminService.getFailedLogins(hours, pageable));
    }
    
    @GetMapping("/security/suspicious-ips")
    public ResponseEntity<List<SecurityAnalysisDto.SuspiciousIP>> getSuspiciousIPs(
            @RequestParam(defaultValue = "24") int hours,
            @RequestParam(defaultValue = "5") int threshold) {
        return ResponseEntity.ok(adminService.getSuspiciousIPs(hours, threshold));
    }
}
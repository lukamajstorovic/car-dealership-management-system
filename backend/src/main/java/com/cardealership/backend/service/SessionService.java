package com.cardealership.backend.service;

import com.cardealership.backend.dto.SessionDto;
import com.cardealership.backend.model.User;
import com.cardealership.backend.model.UserSession;
import com.cardealership.backend.repository.UserSessionRepository;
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
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SessionService {
    
    private final UserSessionRepository sessionRepository;
    
    public String createSession(User user) {
        String sessionId = UUID.randomUUID().toString();
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        String ipAddress = "unknown";
        String userAgent = "unknown";
        
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            ipAddress = getClientIpAddress(request);
            userAgent = request.getHeader("User-Agent");
        }
        
        UserSession session = UserSession.builder()
            .sessionId(sessionId)
            .user(user)
            .ipAddress(ipAddress)
            .userAgent(userAgent)
            .active(true)
            .build();
        
        sessionRepository.save(session);
        log.debug("Created session {} for user {}", sessionId, user.getUsername());
        
        return sessionId;
    }
    
    public void updateSessionActivity(String sessionId) {
        sessionRepository.findBySessionIdAndActiveTrue(sessionId)
            .ifPresent(session -> {
                session.setLastActivity(LocalDateTime.now());
                sessionRepository.save(session);
            });
    }
    
    public void deactivateSession(String sessionId) {
        sessionRepository.deactivateSession(sessionId, LocalDateTime.now());
        log.debug("Deactivated session {}", sessionId);
    }
    
    public void deactivateUserSessions(Long userId) {
        int deactivated = sessionRepository.deactivateUserSessions(userId, LocalDateTime.now());
        log.debug("Deactivated {} sessions for user {}", deactivated, userId);
    }
    
    public List<SessionDto> getActiveSessions() {
        List<UserSession> sessions = sessionRepository.findByActiveTrue();
        
        return sessions.stream()
            .map(session -> SessionDto.builder()
                .sessionId(session.getSessionId())
                .userId(session.getUser().getId())
                .username(session.getUser().getUsername())
                .ipAddress(session.getIpAddress())
                .userAgent(session.getUserAgent())
                .loginTime(session.getLoginTime())
                .lastActivity(session.getLastActivity())
                .active(session.getActive())
                .build())
            .collect(Collectors.toList());
    }
    
    public long getActiveSessionCount() {
        return sessionRepository.countByActiveTrue();
    }
    
    public long getDailyActiveUsers() {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        return sessionRepository.countByLoginTimeBetween(startOfDay, endOfDay);
    }
    
    @Scheduled(fixedRate = 300000) // Run every 5 minutes
    public void cleanupInactiveSessions() {
        LocalDateTime threshold = LocalDateTime.now().minusHours(2); // 2 hours inactivity
        int deactivated = sessionRepository.deactivateInactiveSessions(threshold, LocalDateTime.now());
        if (deactivated > 0) {
            log.info("Deactivated {} inactive sessions", deactivated);
        }
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        String xRealIp = request.getHeader("X-Real-IP");
        
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        } else if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        } else {
            return request.getRemoteAddr();
        }
    }
}
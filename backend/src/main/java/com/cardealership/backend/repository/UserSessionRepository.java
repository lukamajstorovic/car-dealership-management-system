package com.cardealership.backend.repository;

import com.cardealership.backend.model.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, String> {
    
    List<UserSession> findByActiveTrue();
    
    List<UserSession> findByUserIdAndActiveTrue(Long userId);
    
    Optional<UserSession> findBySessionIdAndActiveTrue(String sessionId);
    
    long countByActiveTrue();
    
    long countByLoginTimeBetween(LocalDateTime start, LocalDateTime end);
    
    @Modifying
    @Query("UPDATE UserSession s SET s.active = false, s.logoutTime = :logoutTime WHERE s.sessionId = :sessionId")
    int deactivateSession(@Param("sessionId") String sessionId, @Param("logoutTime") LocalDateTime logoutTime);
    
    @Modifying
    @Query("UPDATE UserSession s SET s.active = false, s.logoutTime = :logoutTime WHERE s.user.id = :userId AND s.active = true")
    int deactivateUserSessions(@Param("userId") Long userId, @Param("logoutTime") LocalDateTime logoutTime);
    
    @Modifying
    @Query("UPDATE UserSession s SET s.active = false, s.logoutTime = :logoutTime WHERE s.lastActivity < :inactivityThreshold AND s.active = true")
    int deactivateInactiveSessions(@Param("inactivityThreshold") LocalDateTime inactivityThreshold, @Param("logoutTime") LocalDateTime logoutTime);
}
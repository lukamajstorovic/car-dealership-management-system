package com.cardealership.backend.repository;

import com.cardealership.backend.model.LoginHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Long> {
    
    // Find recent login attempts for a user
    List<LoginHistory> findByUsernameAndLoginTimeBetweenOrderByLoginTimeDesc(
        String username, 
        LocalDateTime startTime, 
        LocalDateTime endTime
    );
    
    // Find failed login attempts in time period
    List<LoginHistory> findByLoginTypeInAndLoginTimeBetween(
        List<LoginHistory.LoginType> loginTypes,
        LocalDateTime startTime,
        LocalDateTime endTime
    );
    
    // Count failed login attempts in time period
    long countByLoginTypeInAndLoginTimeBetween(
        List<LoginHistory.LoginType> loginTypes,
        LocalDateTime startTime,
        LocalDateTime endTime
    );
    
    // Find last successful login for user
    Optional<LoginHistory> findTopByUsernameAndLoginTypeOrderByLoginTimeDesc(
        String username, 
        LoginHistory.LoginType loginType
    );
    
    // Find users with multiple IP addresses (suspicious activity)
    @Query("SELECT lh.username, COUNT(DISTINCT lh.ipAddress) as ipCount " +
           "FROM LoginHistory lh " +
           "WHERE lh.loginTime BETWEEN :startTime AND :endTime " +
           "AND lh.loginType = 'SUCCESS' " +
           "GROUP BY lh.username " +
           "HAVING COUNT(DISTINCT lh.ipAddress) > :threshold")
    List<Object[]> findUsersWithMultipleIPs(
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime,
        @Param("threshold") int threshold
    );
    
    // Find recent failed login attempts by IP
    @Query("SELECT lh.ipAddress, COUNT(lh) as attemptCount " +
           "FROM LoginHistory lh " +
           "WHERE lh.loginType IN :failedTypes " +
           "AND lh.loginTime BETWEEN :startTime AND :endTime " +
           "GROUP BY lh.ipAddress " +
           "HAVING COUNT(lh) > :threshold " +
           "ORDER BY COUNT(lh) DESC")
    List<Object[]> findSuspiciousIPs(
        @Param("failedTypes") List<LoginHistory.LoginType> failedTypes,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime,
        @Param("threshold") int threshold
    );
    
    // Count unique active users in time period
    @Query("SELECT COUNT(DISTINCT lh.username) " +
           "FROM LoginHistory lh " +
           "WHERE lh.loginType = 'SUCCESS' " +
           "AND lh.loginTime BETWEEN :startTime AND :endTime")
    long countActiveUsersInPeriod(
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );
    
    // Find users who haven't logged in recently
    @Query("SELECT DISTINCT u.username " +
           "FROM User u " +
           "WHERE u.username NOT IN (" +
           "    SELECT DISTINCT lh.username " +
           "    FROM LoginHistory lh " +
           "    WHERE lh.loginType = 'SUCCESS' " +
           "    AND lh.loginTime > :cutoffTime" +
           ")")
    List<String> findInactiveUsersSince(@Param("cutoffTime") LocalDateTime cutoffTime);
    
    // Find old records for cleanup
    List<LoginHistory> findByLoginTimeBefore(LocalDateTime cutoffTime);
    
    // Additional methods for admin service
    List<LoginHistory> findByUsernameAndLoginTypeAndLoginTimeBetweenOrderByLoginTimeDesc(
        String username, LoginHistory.LoginType loginType, LocalDateTime start, LocalDateTime end);
        
    List<LoginHistory> findByLoginTypeAndLoginTimeBetweenOrderByLoginTimeDesc(
        LoginHistory.LoginType loginType, LocalDateTime start, LocalDateTime end);
        
    List<LoginHistory> findByLoginTimeBetweenOrderByLoginTimeDesc(LocalDateTime start, LocalDateTime end);
    
    long countByLoginTimeBetween(LocalDateTime start, LocalDateTime end);
}
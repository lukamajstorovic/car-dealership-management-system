package com.cardealership.backend.repository;

import com.cardealership.backend.model.QuotaPerformance;
import com.cardealership.backend.model.QuotaPerformance.AchievementStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface QuotaPerformanceRepository extends JpaRepository<QuotaPerformance, Long> {
    
    // Find performance by quota ID
    Optional<QuotaPerformance> findByQuotaId(Long quotaId);
    
    // Find performance by employee
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.employee.id = :employeeId ORDER BY qp.quota.periodStart DESC")
    List<QuotaPerformance> findByEmployeeId(@Param("employeeId") Long employeeId);
    
    // Find performance by dealership
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.dealership.id = :dealershipId ORDER BY qp.quota.periodStart DESC")
    List<QuotaPerformance> findByDealershipId(@Param("dealershipId") Long dealershipId);
    
    // Find current period performances
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.isActive = true AND qp.quota.periodStart <= :currentDate AND qp.quota.periodEnd >= :currentDate")
    List<QuotaPerformance> findCurrentPerformances(@Param("currentDate") LocalDate currentDate);
    
    // Find performances by achievement status
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.achievementStatus = :status AND qp.quota.isActive = true")
    List<QuotaPerformance> findByAchievementStatus(@Param("status") AchievementStatus status);
    
    // Find top performers in current period
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.isActive = true AND qp.quota.periodStart <= :currentDate AND qp.quota.periodEnd >= :currentDate ORDER BY qp.overallAchievementPercentage DESC")
    List<QuotaPerformance> findTopCurrentPerformers(@Param("currentDate") LocalDate currentDate);
    
    // Find performances for a specific period
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.periodStart <= :endDate AND qp.quota.periodEnd >= :startDate ORDER BY qp.overallAchievementPercentage DESC")
    List<QuotaPerformance> findPerformancesInDateRange(@Param("startDate") LocalDate startDate, 
                                                        @Param("endDate") LocalDate endDate);
    
    // Find performances by multiple employees (for team reports)
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.quota.employee.id IN :employeeIds ORDER BY qp.quota.periodStart DESC, qp.overallAchievementPercentage DESC")
    List<QuotaPerformance> findByEmployeeIds(@Param("employeeIds") List<Long> employeeIds);
    
    // Count achievements by status for reporting
    @Query("SELECT qp.achievementStatus, COUNT(qp) FROM QuotaPerformance qp WHERE qp.quota.isActive = true AND qp.quota.periodStart <= :currentDate AND qp.quota.periodEnd >= :currentDate GROUP BY qp.achievementStatus")
    List<Object[]> countCurrentAchievementsByStatus(@Param("currentDate") LocalDate currentDate);
    
    // Find performers who exceeded their targets
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.achievementStatus = 'EXCEEDED' AND qp.quota.periodStart <= :endDate AND qp.quota.periodEnd >= :startDate ORDER BY qp.overallAchievementPercentage DESC")
    List<QuotaPerformance> findExceededPerformersInPeriod(@Param("startDate") LocalDate startDate, 
                                                           @Param("endDate") LocalDate endDate);
    
    // Find underperformers for intervention
    @Query("SELECT qp FROM QuotaPerformance qp WHERE qp.achievementStatus IN ('BEHIND', 'SIGNIFICANTLY_BEHIND') AND qp.quota.isActive = true AND qp.quota.periodStart <= :currentDate AND qp.quota.periodEnd >= :currentDate ORDER BY qp.overallAchievementPercentage ASC")
    List<QuotaPerformance> findCurrentUnderperformers(@Param("currentDate") LocalDate currentDate);
}
package com.cardealership.backend.repository;

import com.cardealership.backend.model.SalesQuota;
import com.cardealership.backend.model.SalesQuota.QuotaPeriod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SalesQuotaRepository extends JpaRepository<SalesQuota, Long> {
    
    // Find quotas by employee
    List<SalesQuota> findByEmployeeIdAndIsActiveTrue(Long employeeId);
    
    // Find quotas by dealership
    List<SalesQuota> findByDealershipIdAndIsActiveTrue(Long dealershipId);
    
    // Find quotas by created by (manager)
    List<SalesQuota> findByCreatedByIdAndIsActiveTrue(Long createdById);
    
    // Find current quotas (active and within current period)
    @Query("SELECT q FROM SalesQuota q WHERE q.isActive = true AND q.periodStart <= :currentDate AND q.periodEnd >= :currentDate")
    List<SalesQuota> findCurrentQuotas(@Param("currentDate") LocalDate currentDate);
    
    // Find quota for specific employee and period
    @Query("SELECT q FROM SalesQuota q WHERE q.employee.id = :employeeId AND q.period = :period AND q.targetYear = :year AND q.targetMonth = :month AND q.isActive = true")
    Optional<SalesQuota> findByEmployeeAndMonthlyPeriod(@Param("employeeId") Long employeeId, 
                                                         @Param("period") QuotaPeriod period,
                                                         @Param("year") Integer year, 
                                                         @Param("month") Integer month);
    
    @Query("SELECT q FROM SalesQuota q WHERE q.employee.id = :employeeId AND q.period = :period AND q.targetYear = :year AND q.targetQuarter = :quarter AND q.isActive = true")
    Optional<SalesQuota> findByEmployeeAndQuarterlyPeriod(@Param("employeeId") Long employeeId, 
                                                           @Param("period") QuotaPeriod period,
                                                           @Param("year") Integer year, 
                                                           @Param("quarter") Integer quarter);
    
    // Find quotas for a specific period
    @Query("SELECT q FROM SalesQuota q WHERE q.period = :period AND q.targetYear = :year AND q.targetMonth = :month AND q.isActive = true")
    List<SalesQuota> findByMonthlyPeriod(@Param("period") QuotaPeriod period,
                                         @Param("year") Integer year, 
                                         @Param("month") Integer month);
    
    @Query("SELECT q FROM SalesQuota q WHERE q.period = :period AND q.targetYear = :year AND q.targetQuarter = :quarter AND q.isActive = true")
    List<SalesQuota> findByQuarterlyPeriod(@Param("period") QuotaPeriod period,
                                           @Param("year") Integer year, 
                                           @Param("quarter") Integer quarter);
    
    // Find quotas overlapping with a date range
    @Query("SELECT q FROM SalesQuota q WHERE q.isActive = true AND q.periodStart <= :endDate AND q.periodEnd >= :startDate")
    List<SalesQuota> findQuotasInDateRange(@Param("startDate") LocalDate startDate, 
                                           @Param("endDate") LocalDate endDate);
    
    // Find quotas by multiple employees (for managers checking their team)
    @Query("SELECT q FROM SalesQuota q WHERE q.employee.id IN :employeeIds AND q.isActive = true ORDER BY q.periodStart DESC")
    List<SalesQuota> findByEmployeeIds(@Param("employeeIds") List<Long> employeeIds);
    
    // Find quotas by dealership and period
    @Query("SELECT q FROM SalesQuota q WHERE q.dealership.id = :dealershipId AND q.periodStart <= :endDate AND q.periodEnd >= :startDate AND q.isActive = true")
    List<SalesQuota> findByDealershipAndDateRange(@Param("dealershipId") Long dealershipId,
                                                   @Param("startDate") LocalDate startDate,
                                                   @Param("endDate") LocalDate endDate);
    
    // Check if quota exists for employee in period (to prevent duplicates)
    @Query("SELECT COUNT(q) > 0 FROM SalesQuota q WHERE q.employee.id = :employeeId AND q.period = :period AND q.targetYear = :year AND (:month IS NULL OR q.targetMonth = :month) AND (:quarter IS NULL OR q.targetQuarter = :quarter) AND q.isActive = true")
    boolean existsByEmployeeAndPeriod(@Param("employeeId") Long employeeId,
                                      @Param("period") QuotaPeriod period,
                                      @Param("year") Integer year,
                                      @Param("month") Integer month,
                                      @Param("quarter") Integer quarter);
}
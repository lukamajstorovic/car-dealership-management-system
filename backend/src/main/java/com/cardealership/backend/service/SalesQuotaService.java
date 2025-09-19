package com.cardealership.backend.service;

import com.cardealership.backend.model.*;
import com.cardealership.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SalesQuotaService {
    
    private final SalesQuotaRepository salesQuotaRepository;
    private final QuotaPerformanceRepository quotaPerformanceRepository;
    private final SaleRepository saleRepository;
    private final UserRepository userRepository;
    private final DealershipRepository dealershipRepository;
    
    @Transactional
    public SalesQuota createQuota(SalesQuota quota) {
        log.info("Creating new sales quota for employee {} in period {}", 
                quota.getEmployee().getId(), quota.getPeriodDisplayName());
        
        // Validate quota doesn't already exist for this employee and period
        validateUniqueQuota(quota);
        
        // Save quota
        SalesQuota savedQuota = salesQuotaRepository.save(quota);
        
        // Create initial performance record
        QuotaPerformance performance = QuotaPerformance.builder()
                .quota(savedQuota)
                .carsSold(0)
                .totalProfit(BigDecimal.ZERO)
                .totalRevenue(BigDecimal.ZERO)
                .build();
        
        quotaPerformanceRepository.save(performance);
        
        log.info("Created quota with ID {} and initial performance record", savedQuota.getId());
        return savedQuota;
    }
    
    @Transactional
    public SalesQuota updateQuota(Long quotaId, SalesQuota updatedQuota) {
        log.info("Updating quota with ID {}", quotaId);
        
        SalesQuota existingQuota = salesQuotaRepository.findById(quotaId)
                .orElseThrow(() -> new RuntimeException("Kvota nije pronađena"));
        
        // Update fields
        existingQuota.setCarsTarget(updatedQuota.getCarsTarget());
        existingQuota.setProfitTarget(updatedQuota.getProfitTarget());
        existingQuota.setRevenueTarget(updatedQuota.getRevenueTarget());
        existingQuota.setDescription(updatedQuota.getDescription());
        existingQuota.setActive(updatedQuota.isActive());
        
        SalesQuota savedQuota = salesQuotaRepository.save(existingQuota);
        
        // Recalculate performance
        recalculateQuotaPerformance(quotaId);
        
        return savedQuota;
    }
    
    @Transactional
    public void deleteQuota(Long quotaId) {
        log.info("Deactivating quota with ID {}", quotaId);
        
        SalesQuota quota = salesQuotaRepository.findById(quotaId)
                .orElseThrow(() -> new RuntimeException("Kvota nije pronađena"));
        
        quota.setActive(false);
        salesQuotaRepository.save(quota);
    }
    
    public List<SalesQuota> getQuotasByEmployee(Long employeeId) {
        return salesQuotaRepository.findByEmployeeIdAndIsActiveTrue(employeeId);
    }
    
    public List<SalesQuota> getQuotasByDealership(Long dealershipId) {
        return salesQuotaRepository.findByDealershipIdAndIsActiveTrue(dealershipId);
    }
    
    public List<SalesQuota> getQuotasByManager(Long managerId) {
        return salesQuotaRepository.findByCreatedByIdAndIsActiveTrue(managerId);
    }
    
    public List<SalesQuota> getCurrentQuotas() {
        return salesQuotaRepository.findCurrentQuotas(LocalDate.now());
    }
    
    public List<SalesQuota> getQuotasForTeam(Long managerId) {
        // Get all employees managed by this manager
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> employeeIds = teamMembers.stream()
                .map(User::getId)
                .collect(Collectors.toList());
        
        if (employeeIds.isEmpty()) {
            return List.of();
        }
        
        return salesQuotaRepository.findByEmployeeIds(employeeIds);
    }
    
    @Transactional
    public void recalculateAllCurrentQuotaPerformances() {
        log.info("Recalculating all current quota performances");
        
        List<SalesQuota> currentQuotas = getCurrentQuotas();
        for (SalesQuota quota : currentQuotas) {
            recalculateQuotaPerformance(quota.getId());
        }
        
        log.info("Recalculated {} quota performances", currentQuotas.size());
    }
    
    @Transactional
    public void recalculateQuotaPerformance(Long quotaId) {
        SalesQuota quota = salesQuotaRepository.findById(quotaId)
                .orElseThrow(() -> new RuntimeException("Kvota nije pronađena"));
        
        // Get or create performance record
        QuotaPerformance performance = quotaPerformanceRepository.findByQuotaId(quotaId)
                .orElse(QuotaPerformance.builder()
                        .quota(quota)
                        .carsSold(0)
                        .totalProfit(BigDecimal.ZERO)
                        .totalRevenue(BigDecimal.ZERO)
                        .build());
        
        // Calculate actual performance from sales
        List<Sale> salesInPeriod = saleRepository.findByEmployeeIdAndSaleDateBetweenOrderBySaleDateDesc(
                quota.getEmployee().getId(), 
                quota.getPeriodStart(), 
                quota.getPeriodEnd()
        );
        
        int carsSold = salesInPeriod.size();
        BigDecimal totalProfit = salesInPeriod.stream()
                .map(Sale::getProfit)
                .filter(profit -> profit != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalRevenue = salesInPeriod.stream()
                .map(Sale::getSalePrice)
                .filter(price -> price != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Update performance
        performance.setCarsSold(carsSold);
        performance.setTotalProfit(totalProfit);
        performance.setTotalRevenue(totalRevenue);
        
        // Save - calculations happen in @PreUpdate
        quotaPerformanceRepository.save(performance);
        
        log.debug("Recalculated performance for quota {}: {} cars, €{} profit, €{} revenue", 
                quotaId, carsSold, totalProfit, totalRevenue);
    }
    
    public Optional<QuotaPerformance> getQuotaPerformance(Long quotaId) {
        return quotaPerformanceRepository.findByQuotaId(quotaId);
    }
    
    public List<QuotaPerformance> getPerformancesByEmployee(Long employeeId) {
        return quotaPerformanceRepository.findByEmployeeId(employeeId);
    }
    
    public List<QuotaPerformance> getCurrentPerformances() {
        return quotaPerformanceRepository.findCurrentPerformances(LocalDate.now());
    }
    
    public List<QuotaPerformance> getTopCurrentPerformers() {
        return quotaPerformanceRepository.findTopCurrentPerformers(LocalDate.now());
    }
    
    public List<QuotaPerformance> getCurrentUnderperformers() {
        return quotaPerformanceRepository.findCurrentUnderperformers(LocalDate.now());
    }
    
    private void validateUniqueQuota(SalesQuota quota) {
        boolean exists = salesQuotaRepository.existsByEmployeeAndPeriod(
                quota.getEmployee().getId(),
                quota.getPeriod(),
                quota.getTargetYear(),
                quota.getTargetMonth(),
                quota.getTargetQuarter()
        );
        
        if (exists) {
            throw new RuntimeException("Kvota za ovog zaposlenika i period već postoji");
        }
    }
    
    public boolean canManageEmployee(Long managerId, Long employeeId) {
        Optional<User> employee = userRepository.findById(employeeId);
        if (employee.isEmpty()) {
            return false;
        }
        
        User manager = userRepository.findById(managerId).orElse(null);
        if (manager == null) {
            return false;
        }
        
        // Admin and regional managers can manage anyone
        if (manager.getRole() == Role.ADMIN || manager.getRole() == Role.REGIONAL_MANAGER) {
            return true;
        }
        
        // Dealership managers can manage employees in their dealership
        if (manager.getRole() == Role.DEALERSHIP_MANAGER) {
            return employee.get().getDealership() != null && 
                   employee.get().getDealership().equals(manager.getDealership());
        }
        
        return false;
    }
}
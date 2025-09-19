package com.cardealership.backend.controller;

import com.cardealership.backend.model.*;
import com.cardealership.backend.service.SalesQuotaService;
import com.cardealership.backend.service.UserService;
import com.cardealership.backend.service.DealershipService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/quotas")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class SalesQuotaController {
    
    private final SalesQuotaService salesQuotaService;
    private final UserService userService;
    private final DealershipService dealershipService;
    
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<?> createQuota(@Valid @RequestBody CreateQuotaRequest request, 
                                         Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            // Check if current user can manage the target employee
            if (!salesQuotaService.canManageEmployee(currentUser.getId(), request.getEmployeeId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Nemate dozvolu upravljanja ovim zaposlenikom"));
            }
            
            User employee = userService.findById(request.getEmployeeId())
                    .orElseThrow(() -> new RuntimeException("Zaposlenik nije pronađen"));
            
            Dealership dealership = dealershipService.findById(request.getDealershipId())
                    .orElseThrow(() -> new RuntimeException("Zastupstvo nije pronađeno"));
            
            SalesQuota quota = SalesQuota.builder()
                    .employee(employee)
                    .dealership(dealership)
                    .createdBy(currentUser)
                    .period(request.getPeriod())
                    .targetYear(request.getTargetYear())
                    .targetMonth(request.getTargetMonth())
                    .targetQuarter(request.getTargetQuarter())
                    .carsTarget(request.getCarsTarget())
                    .profitTarget(request.getProfitTarget())
                    .revenueTarget(request.getRevenueTarget())
                    .description(request.getDescription())
                    .periodStart(request.getPeriodStart())
                    .periodEnd(request.getPeriodEnd())
                    .build();
            
            SalesQuota savedQuota = salesQuotaService.createQuota(quota);
            return ResponseEntity.ok(savedQuota);
            
        } catch (Exception e) {
            log.error("Error creating quota", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/{quotaId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<?> updateQuota(@PathVariable Long quotaId,
                                         @Valid @RequestBody UpdateQuotaRequest request,
                                         Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            SalesQuota existingQuota = salesQuotaService.getQuotasByEmployee(request.getEmployeeId())
                    .stream()
                    .filter(q -> q.getId().equals(quotaId))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Kvota nije pronađena"));
            
            // Check permissions
            if (!salesQuotaService.canManageEmployee(currentUser.getId(), existingQuota.getEmployee().getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Nemate dozvolu upravljanja ovom kvotom"));
            }
            
            SalesQuota updatedQuota = SalesQuota.builder()
                    .carsTarget(request.getCarsTarget())
                    .profitTarget(request.getProfitTarget())
                    .revenueTarget(request.getRevenueTarget())
                    .description(request.getDescription())
                    .isActive(request.isActive())
                    .build();
            
            SalesQuota savedQuota = salesQuotaService.updateQuota(quotaId, updatedQuota);
            return ResponseEntity.ok(savedQuota);
            
        } catch (Exception e) {
            log.error("Error updating quota", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/{quotaId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<?> deleteQuota(@PathVariable Long quotaId, Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            // Additional permission check can be added here
            salesQuotaService.deleteQuota(quotaId);
            return ResponseEntity.ok(Map.of("message", "Kvota je uspješno obrisana"));
            
        } catch (Exception e) {
            log.error("Error deleting quota", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER', 'SALESPERSON')")
    public ResponseEntity<List<SalesQuota>> getQuotasByEmployee(@PathVariable Long employeeId,
                                                                Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            // Users can view their own quotas, managers can view their team's quotas
            if (!currentUser.getId().equals(employeeId) && 
                !salesQuotaService.canManageEmployee(currentUser.getId(), employeeId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            List<SalesQuota> quotas = salesQuotaService.getQuotasByEmployee(employeeId);
            return ResponseEntity.ok(quotas);
            
        } catch (Exception e) {
            log.error("Error fetching employee quotas", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/dealership/{dealershipId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<SalesQuota>> getQuotasByDealership(@PathVariable Long dealershipId) {
        try {
            List<SalesQuota> quotas = salesQuotaService.getQuotasByDealership(dealershipId);
            return ResponseEntity.ok(quotas);
        } catch (Exception e) {
            log.error("Error fetching dealership quotas", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<SalesQuota>> getCurrentQuotas() {
        try {
            List<SalesQuota> quotas = salesQuotaService.getCurrentQuotas();
            return ResponseEntity.ok(quotas);
        } catch (Exception e) {
            log.error("Error fetching current quotas", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/team")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<SalesQuota>> getTeamQuotas(Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            List<SalesQuota> quotas = salesQuotaService.getQuotasForTeam(currentUser.getId());
            return ResponseEntity.ok(quotas);
        } catch (Exception e) {
            log.error("Error fetching team quotas", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{quotaId}/performance")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER', 'SALESPERSON')")
    public ResponseEntity<QuotaPerformance> getQuotaPerformance(@PathVariable Long quotaId,
                                                                Authentication authentication) {
        try {
            User currentUser = userService.findByUsername(authentication.getName());
            
            Optional<QuotaPerformance> performance = salesQuotaService.getQuotaPerformance(quotaId);
            if (performance.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            // Check permissions
            Long employeeId = performance.get().getQuota().getEmployee().getId();
            if (!currentUser.getId().equals(employeeId) && 
                !salesQuotaService.canManageEmployee(currentUser.getId(), employeeId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            return ResponseEntity.ok(performance.get());
        } catch (Exception e) {
            log.error("Error fetching quota performance", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/performance/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<QuotaPerformance>> getCurrentPerformances() {
        try {
            List<QuotaPerformance> performances = salesQuotaService.getCurrentPerformances();
            return ResponseEntity.ok(performances);
        } catch (Exception e) {
            log.error("Error fetching current performances", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/performance/top")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<QuotaPerformance>> getTopPerformers() {
        try {
            List<QuotaPerformance> performers = salesQuotaService.getTopCurrentPerformers();
            return ResponseEntity.ok(performers);
        } catch (Exception e) {
            log.error("Error fetching top performers", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/performance/underperformers")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<QuotaPerformance>> getUnderperformers() {
        try {
            List<QuotaPerformance> underperformers = salesQuotaService.getCurrentUnderperformers();
            return ResponseEntity.ok(underperformers);
        } catch (Exception e) {
            log.error("Error fetching underperformers", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/recalculate")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER')")
    public ResponseEntity<?> recalculatePerformances() {
        try {
            salesQuotaService.recalculateAllCurrentQuotaPerformances();
            return ResponseEntity.ok(Map.of("message", "Performanse su uspješno preračunate"));
        } catch (Exception e) {
            log.error("Error recalculating performances", e);
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
    
    // DTOs
    public static class CreateQuotaRequest {
        private Long employeeId;
        private Long dealershipId;
        private SalesQuota.QuotaPeriod period;
        private Integer targetYear;
        private Integer targetMonth;
        private Integer targetQuarter;
        private Integer carsTarget;
        private java.math.BigDecimal profitTarget;
        private java.math.BigDecimal revenueTarget;
        private String description;
        private LocalDate periodStart;
        private LocalDate periodEnd;
        
        // Getters and setters
        public Long getEmployeeId() { return employeeId; }
        public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
        
        public Long getDealershipId() { return dealershipId; }
        public void setDealershipId(Long dealershipId) { this.dealershipId = dealershipId; }
        
        public SalesQuota.QuotaPeriod getPeriod() { return period; }
        public void setPeriod(SalesQuota.QuotaPeriod period) { this.period = period; }
        
        public Integer getTargetYear() { return targetYear; }
        public void setTargetYear(Integer targetYear) { this.targetYear = targetYear; }
        
        public Integer getTargetMonth() { return targetMonth; }
        public void setTargetMonth(Integer targetMonth) { this.targetMonth = targetMonth; }
        
        public Integer getTargetQuarter() { return targetQuarter; }
        public void setTargetQuarter(Integer targetQuarter) { this.targetQuarter = targetQuarter; }
        
        public Integer getCarsTarget() { return carsTarget; }
        public void setCarsTarget(Integer carsTarget) { this.carsTarget = carsTarget; }
        
        public java.math.BigDecimal getProfitTarget() { return profitTarget; }
        public void setProfitTarget(java.math.BigDecimal profitTarget) { this.profitTarget = profitTarget; }
        
        public java.math.BigDecimal getRevenueTarget() { return revenueTarget; }
        public void setRevenueTarget(java.math.BigDecimal revenueTarget) { this.revenueTarget = revenueTarget; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public LocalDate getPeriodStart() { return periodStart; }
        public void setPeriodStart(LocalDate periodStart) { this.periodStart = periodStart; }
        
        public LocalDate getPeriodEnd() { return periodEnd; }
        public void setPeriodEnd(LocalDate periodEnd) { this.periodEnd = periodEnd; }
    }
    
    public static class UpdateQuotaRequest {
        private Long employeeId;
        private Integer carsTarget;
        private java.math.BigDecimal profitTarget;
        private java.math.BigDecimal revenueTarget;
        private String description;
        private boolean isActive = true;
        
        // Getters and setters
        public Long getEmployeeId() { return employeeId; }
        public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
        
        public Integer getCarsTarget() { return carsTarget; }
        public void setCarsTarget(Integer carsTarget) { this.carsTarget = carsTarget; }
        
        public java.math.BigDecimal getProfitTarget() { return profitTarget; }
        public void setProfitTarget(java.math.BigDecimal profitTarget) { this.profitTarget = profitTarget; }
        
        public java.math.BigDecimal getRevenueTarget() { return revenueTarget; }
        public void setRevenueTarget(java.math.BigDecimal revenueTarget) { this.revenueTarget = revenueTarget; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public boolean isActive() { return isActive; }
        public void setActive(boolean active) { isActive = active; }
    }
}
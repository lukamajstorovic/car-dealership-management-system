package com.cardealership.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sales_quotas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesQuota {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    @NotNull(message = "Zaposlenik je obavezan")
    private User employee;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dealership_id", nullable = false)
    @NotNull(message = "Zastupstvo je obavezno")
    private Dealership dealership;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by_id", nullable = false)
    @NotNull(message = "Kreator kvote je obavezan")
    private User createdBy;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "Period je obavezan")
    private QuotaPeriod period;
    
    @Column(name = "target_year", nullable = false)
    @NotNull(message = "Godina je obavezna")
    private Integer targetYear;
    
    @Column(name = "target_month")
    private Integer targetMonth;
    
    @Column(name = "target_quarter")
    private Integer targetQuarter;
    
    @Column(name = "cars_target")
    @Min(value = 0, message = "Cilj vozila mora biti pozitivan")
    private Integer carsTarget;
    
    @Column(name = "profit_target", precision = 12, scale = 2)
    @Min(value = 0, message = "Cilj profita mora biti pozitivan")
    private BigDecimal profitTarget;
    
    @Column(name = "revenue_target", precision = 12, scale = 2)
    @Min(value = 0, message = "Cilj prihoda mora biti pozitivan")
    private BigDecimal revenueTarget;
    
    @Column(name = "period_start", nullable = false)
    @NotNull(message = "Početak perioda je obavezan")
    private LocalDate periodStart;
    
    @Column(name = "period_end", nullable = false)
    @NotNull(message = "Kraj perioda je obavezan")
    private LocalDate periodEnd;
    
    @Column(name = "is_active")
    @Builder.Default
    private boolean isActive = true;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        
        // Auto-calculate period dates if not set
        if (periodStart == null || periodEnd == null) {
            calculatePeriodDates();
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    private void calculatePeriodDates() {
        if (period == QuotaPeriod.MONTHLY && targetMonth != null && targetYear != null) {
            periodStart = LocalDate.of(targetYear, targetMonth, 1);
            periodEnd = periodStart.withDayOfMonth(periodStart.lengthOfMonth());
        } else if (period == QuotaPeriod.QUARTERLY && targetQuarter != null && targetYear != null) {
            int startMonth = (targetQuarter - 1) * 3 + 1;
            periodStart = LocalDate.of(targetYear, startMonth, 1);
            periodEnd = periodStart.plusMonths(2).withDayOfMonth(periodStart.plusMonths(2).lengthOfMonth());
        }
    }
    
    public String getPeriodDisplayName() {
        if (period == QuotaPeriod.MONTHLY) {
            return String.format("%02d/%d", targetMonth, targetYear);
        } else if (period == QuotaPeriod.QUARTERLY) {
            return String.format("Q%d %d", targetQuarter, targetYear);
        }
        return period.toString();
    }
    
    public boolean isCurrentPeriod() {
        LocalDate now = LocalDate.now();
        return now.isAfter(periodStart.minusDays(1)) && now.isBefore(periodEnd.plusDays(1));
    }
    
    public enum QuotaPeriod {
        MONTHLY("Mjesečno"),
        QUARTERLY("Kvartalno");
        
        private final String displayName;
        
        QuotaPeriod(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
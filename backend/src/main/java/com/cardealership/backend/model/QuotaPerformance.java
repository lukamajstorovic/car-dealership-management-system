package com.cardealership.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Entity
@Table(name = "quota_performance")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuotaPerformance {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "quota_id", nullable = false, unique = true)
    private SalesQuota quota;
    
    @Column(name = "cars_sold")
    @Builder.Default
    private Integer carsSold = 0;
    
    @Column(name = "total_profit", precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal totalProfit = BigDecimal.ZERO;
    
    @Column(name = "total_revenue", precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    
    @Column(name = "cars_achievement_percentage", precision = 5, scale = 2)
    private BigDecimal carsAchievementPercentage;
    
    @Column(name = "profit_achievement_percentage", precision = 5, scale = 2)
    private BigDecimal profitAchievementPercentage;
    
    @Column(name = "revenue_achievement_percentage", precision = 5, scale = 2)
    private BigDecimal revenueAchievementPercentage;
    
    @Column(name = "overall_achievement_percentage", precision = 5, scale = 2)
    private BigDecimal overallAchievementPercentage;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "achievement_status")
    private AchievementStatus achievementStatus;
    
    @Column(name = "last_calculated")
    private LocalDateTime lastCalculated;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        lastCalculated = LocalDateTime.now();
        calculateAchievements();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        lastCalculated = LocalDateTime.now();
        calculateAchievements();
    }
    
    public void calculateAchievements() {
        if (quota == null) return;
        
        // Calculate cars achievement
        if (quota.getCarsTarget() != null && quota.getCarsTarget() > 0) {
            carsAchievementPercentage = BigDecimal.valueOf(carsSold)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(quota.getCarsTarget()), 2, RoundingMode.HALF_UP);
        }
        
        // Calculate profit achievement
        if (quota.getProfitTarget() != null && quota.getProfitTarget().compareTo(BigDecimal.ZERO) > 0) {
            profitAchievementPercentage = totalProfit
                .multiply(BigDecimal.valueOf(100))
                .divide(quota.getProfitTarget(), 2, RoundingMode.HALF_UP);
        }
        
        // Calculate revenue achievement
        if (quota.getRevenueTarget() != null && quota.getRevenueTarget().compareTo(BigDecimal.ZERO) > 0) {
            revenueAchievementPercentage = totalRevenue
                .multiply(BigDecimal.valueOf(100))
                .divide(quota.getRevenueTarget(), 2, RoundingMode.HALF_UP);
        }
        
        // Calculate overall achievement (average of all non-null achievements)
        calculateOverallAchievement();
        
        // Determine achievement status
        determineAchievementStatus();
    }
    
    private void calculateOverallAchievement() {
        BigDecimal sum = BigDecimal.ZERO;
        int count = 0;
        
        if (carsAchievementPercentage != null) {
            sum = sum.add(carsAchievementPercentage);
            count++;
        }
        
        if (profitAchievementPercentage != null) {
            sum = sum.add(profitAchievementPercentage);
            count++;
        }
        
        if (revenueAchievementPercentage != null) {
            sum = sum.add(revenueAchievementPercentage);
            count++;
        }
        
        if (count > 0) {
            overallAchievementPercentage = sum.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
        }
    }
    
    private void determineAchievementStatus() {
        if (overallAchievementPercentage == null) {
            achievementStatus = AchievementStatus.NOT_STARTED;
            return;
        }
        
        if (overallAchievementPercentage.compareTo(BigDecimal.valueOf(100)) >= 0) {
            achievementStatus = AchievementStatus.EXCEEDED;
        } else if (overallAchievementPercentage.compareTo(BigDecimal.valueOf(90)) >= 0) {
            achievementStatus = AchievementStatus.ON_TRACK;
        } else if (overallAchievementPercentage.compareTo(BigDecimal.valueOf(50)) >= 0) {
            achievementStatus = AchievementStatus.BEHIND;
        } else if (overallAchievementPercentage.compareTo(BigDecimal.ZERO) > 0) {
            achievementStatus = AchievementStatus.SIGNIFICANTLY_BEHIND;
        } else {
            achievementStatus = AchievementStatus.NOT_STARTED;
        }
    }
    
    public boolean hasAchievedTarget() {
        return achievementStatus == AchievementStatus.EXCEEDED;
    }
    
    public boolean isOnTrack() {
        return achievementStatus == AchievementStatus.ON_TRACK || achievementStatus == AchievementStatus.EXCEEDED;
    }
    
    public enum AchievementStatus {
        NOT_STARTED("Nije početo"),
        SIGNIFICANTLY_BEHIND("Značajno zaostaje"),
        BEHIND("Zaostaje"),
        ON_TRACK("Na pravom putu"),
        EXCEEDED("Premašeno");
        
        private final String displayName;
        
        AchievementStatus(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
package com.cardealership.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sales")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sale {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "car_id", nullable = false)
    @NotNull(message = "Vozilo je obavezno")
    private Car car;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    @NotNull(message = "Kupac je obavezan")
    private Customer customer;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    @NotNull(message = "Zaposlenik je obavezan")
    private User employee;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dealership_id", nullable = false)
    @NotNull(message = "Zastupstvo je obavezno")
    private Dealership dealership;
    
    @Column(name = "sale_price", nullable = false, precision = 10, scale = 2)
    @NotNull(message = "Cijena prodaje je obavezna")
    @Min(value = 0, message = "Cijena prodaje mora biti pozitivna")
    private BigDecimal salePrice;
    
    @Column(precision = 10, scale = 2)
    private BigDecimal profit;
    
    @Column(name = "sale_date", nullable = false)
    @NotNull(message = "Datum prodaje je obavezan")
    private LocalDate saleDate;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        
        // Calculate profit if not set
        if (profit == null && car != null && car.getCostPrice() != null) {
            profit = salePrice.subtract(BigDecimal.valueOf(car.getCostPrice()));
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
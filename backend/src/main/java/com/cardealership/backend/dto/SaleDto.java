package com.cardealership.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class SaleDto {
    private Long id;
    
    @NotNull(message = "Vozilo je obavezno")
    private Long carId;
    private CarDto car;
    
    @NotNull(message = "Kupac je obavezan")
    private Long customerId;
    private CustomerDto customer;
    
    @NotNull(message = "Zaposlenik je obavezan")
    private Long employeeId;
    private String employeeName;
    
    @NotNull(message = "Zastupstvo je obavezno")
    private Long dealershipId;
    private String dealershipName;
    
    @NotNull(message = "Cijena prodaje je obavezna")
    @Min(value = 0, message = "Cijena prodaje mora biti pozitivna")
    private BigDecimal salePrice;
    
    private BigDecimal profit;
    
    @NotNull(message = "Datum prodaje je obavezan")
    private LocalDate saleDate;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
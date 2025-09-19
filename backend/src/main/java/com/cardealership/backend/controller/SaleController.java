package com.cardealership.backend.controller;

import com.cardealership.backend.dto.SaleDto;
import com.cardealership.backend.mapper.SaleMapper;
import com.cardealership.backend.model.Sale;
import com.cardealership.backend.service.SaleService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sales")
public class SaleController {
    
    private final SaleService saleService;
    
    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }
    
    // GET all sales
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<SaleDto> getAllSales() {
        return saleService.getAllSales()
            .stream()
            .map(SaleMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET sale by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<SaleDto> getSaleById(@PathVariable Long id) {
        Sale sale = saleService.getSaleById(id);
        return ResponseEntity.ok(SaleMapper.toDto(sale));
    }
    
    // CREATE new sale
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<SaleDto> createSale(@Valid @RequestBody SaleDto saleDto) {
        Sale saleEntity = SaleMapper.toEntity(saleDto);
        
        // Set IDs for service to resolve entities
        saleEntity.setCar(new com.cardealership.backend.model.Car());
        saleEntity.getCar().setId(saleDto.getCarId());
        
        saleEntity.setCustomer(new com.cardealership.backend.model.Customer());
        saleEntity.getCustomer().setId(saleDto.getCustomerId());
        
        saleEntity.setEmployee(new com.cardealership.backend.model.User());
        saleEntity.getEmployee().setId(saleDto.getEmployeeId());
        
        saleEntity.setDealership(new com.cardealership.backend.model.Dealership());
        saleEntity.getDealership().setId(saleDto.getDealershipId());
        
        Sale created = saleService.createSale(saleEntity);
        return ResponseEntity
            .created(URI.create("/api/sales/" + created.getId()))
            .body(SaleMapper.toDto(created));
    }
    
    // UPDATE sale
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<SaleDto> updateSale(@PathVariable Long id,
                                             @Valid @RequestBody SaleDto saleDto) {
        Sale updated = saleService.updateSale(id, SaleMapper.toEntity(saleDto));
        return ResponseEntity.ok(SaleMapper.toDto(updated));
    }
    
    // DELETE sale
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSale(@PathVariable Long id) {
        saleService.deleteSale(id);
        return ResponseEntity.noContent().build();
    }
    
    // GET sales by employee
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<SaleDto> getSalesByEmployee(@PathVariable Long employeeId) {
        return saleService.getSalesByEmployee(employeeId)
            .stream()
            .map(SaleMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET sales by dealership
    @GetMapping("/dealership/{dealershipId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<SaleDto> getSalesByDealership(@PathVariable Long dealershipId) {
        return saleService.getSalesByDealership(dealershipId)
            .stream()
            .map(SaleMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET sales by customer
    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<SaleDto> getSalesByCustomer(@PathVariable Long customerId) {
        return saleService.getSalesByCustomer(customerId)
            .stream()
            .map(SaleMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET sales in date range
    @GetMapping("/date-range")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<SaleDto> getSalesInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return saleService.getSalesInDateRange(startDate, endDate)
            .stream()
            .map(SaleMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // Analytics endpoints
    
    // GET total sales metrics
    @GetMapping("/analytics/totals")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<SalesAnalyticsDto> getTotalSalesAnalytics() {
        Long totalSales = saleService.getTotalSalesCount();
        BigDecimal totalProfit = saleService.getTotalProfit();
        
        SalesAnalyticsDto analytics = new SalesAnalyticsDto();
        analytics.setTotalSales(totalSales);
        analytics.setTotalProfit(totalProfit);
        analytics.setAverageProfit(totalSales > 0 ? totalProfit.divide(BigDecimal.valueOf(totalSales), 2, BigDecimal.ROUND_HALF_UP) : BigDecimal.ZERO);
        
        return ResponseEntity.ok(analytics);
    }
    
    // GET employee performance
    @GetMapping("/analytics/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<EmployeePerformanceDto> getEmployeePerformance(@PathVariable Long employeeId) {
        Long totalSales = saleService.getSalesCountByEmployee(employeeId);
        BigDecimal totalProfit = saleService.getTotalProfitByEmployee(employeeId);
        Long thisMonthSales = saleService.getEmployeeSalesThisMonth(employeeId);
        BigDecimal thisMonthProfit = saleService.getEmployeeProfitThisMonth(employeeId);
        
        EmployeePerformanceDto performance = new EmployeePerformanceDto();
        performance.setEmployeeId(employeeId);
        performance.setTotalSales(totalSales);
        performance.setTotalProfit(totalProfit);
        performance.setThisMonthSales(thisMonthSales);
        performance.setThisMonthProfit(thisMonthProfit);
        performance.setAverageProfit(totalSales > 0 ? totalProfit.divide(BigDecimal.valueOf(totalSales), 2, BigDecimal.ROUND_HALF_UP) : BigDecimal.ZERO);
        
        return ResponseEntity.ok(performance);
    }
    
    // GET dealership performance
    @GetMapping("/analytics/dealership/{dealershipId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<DealershipPerformanceDto> getDealershipPerformance(@PathVariable Long dealershipId) {
        Long totalSales = saleService.getSalesCountByDealership(dealershipId);
        BigDecimal totalProfit = saleService.getTotalProfitByDealership(dealershipId);
        
        DealershipPerformanceDto performance = new DealershipPerformanceDto();
        performance.setDealershipId(dealershipId);
        performance.setTotalSales(totalSales);
        performance.setTotalProfit(totalProfit);
        performance.setAverageProfit(totalSales > 0 ? totalProfit.divide(BigDecimal.valueOf(totalSales), 2, BigDecimal.ROUND_HALF_UP) : BigDecimal.ZERO);
        
        return ResponseEntity.ok(performance);
    }
    
    // Analytics DTOs (inner classes for simplicity)
    public static class SalesAnalyticsDto {
        private Long totalSales;
        private BigDecimal totalProfit;
        private BigDecimal averageProfit;
        
        // Getters and setters
        public Long getTotalSales() { return totalSales; }
        public void setTotalSales(Long totalSales) { this.totalSales = totalSales; }
        
        public BigDecimal getTotalProfit() { return totalProfit; }
        public void setTotalProfit(BigDecimal totalProfit) { this.totalProfit = totalProfit; }
        
        public BigDecimal getAverageProfit() { return averageProfit; }
        public void setAverageProfit(BigDecimal averageProfit) { this.averageProfit = averageProfit; }
    }
    
    public static class EmployeePerformanceDto {
        private Long employeeId;
        private Long totalSales;
        private BigDecimal totalProfit;
        private Long thisMonthSales;
        private BigDecimal thisMonthProfit;
        private BigDecimal averageProfit;
        
        // Getters and setters
        public Long getEmployeeId() { return employeeId; }
        public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
        
        public Long getTotalSales() { return totalSales; }
        public void setTotalSales(Long totalSales) { this.totalSales = totalSales; }
        
        public BigDecimal getTotalProfit() { return totalProfit; }
        public void setTotalProfit(BigDecimal totalProfit) { this.totalProfit = totalProfit; }
        
        public Long getThisMonthSales() { return thisMonthSales; }
        public void setThisMonthSales(Long thisMonthSales) { this.thisMonthSales = thisMonthSales; }
        
        public BigDecimal getThisMonthProfit() { return thisMonthProfit; }
        public void setThisMonthProfit(BigDecimal thisMonthProfit) { this.thisMonthProfit = thisMonthProfit; }
        
        public BigDecimal getAverageProfit() { return averageProfit; }
        public void setAverageProfit(BigDecimal averageProfit) { this.averageProfit = averageProfit; }
    }
    
    public static class DealershipPerformanceDto {
        private Long dealershipId;
        private Long totalSales;
        private BigDecimal totalProfit;
        private BigDecimal averageProfit;
        
        // Getters and setters
        public Long getDealershipId() { return dealershipId; }
        public void setDealershipId(Long dealershipId) { this.dealershipId = dealershipId; }
        
        public Long getTotalSales() { return totalSales; }
        public void setTotalSales(Long totalSales) { this.totalSales = totalSales; }
        
        public BigDecimal getTotalProfit() { return totalProfit; }
        public void setTotalProfit(BigDecimal totalProfit) { this.totalProfit = totalProfit; }
        
        public BigDecimal getAverageProfit() { return averageProfit; }
        public void setAverageProfit(BigDecimal averageProfit) { this.averageProfit = averageProfit; }
    }
}
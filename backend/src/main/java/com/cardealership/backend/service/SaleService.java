package com.cardealership.backend.service;

import com.cardealership.backend.model.*;
import com.cardealership.backend.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@Transactional
public class SaleService {
    
    private final SaleRepository saleRepository;
    private final CarService carService;
    private final CustomerService customerService;
    private final UserService userService;
    private final DealershipService dealershipService;
    
    public SaleService(SaleRepository saleRepository,
                       CarService carService,
                       CustomerService customerService,
                       UserService userService,
                       DealershipService dealershipService) {
        this.saleRepository = saleRepository;
        this.carService = carService;
        this.customerService = customerService;
        this.userService = userService;
        this.dealershipService = dealershipService;
    }
    
    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }
    
    public Sale getSaleById(Long id) {
        return saleRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Prodaja nije pronađena: " + id));
    }
    
    @Transactional
    public Sale createSale(Sale sale) {
        // Validate car availability
        Car car = carService.getById(sale.getCar().getId());
        if (car.getStatus() != Car.CarStatus.AVAILABLE) {
            throw new IllegalStateException("Vozilo nije dostupno za prodaju");
        }
        
        // Validate entities exist
        Customer customer = customerService.getCustomerById(sale.getCustomer().getId());
        User employee = userService.findById(sale.getEmployee().getId())
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with id: " + sale.getEmployee().getId()));
        Dealership dealership = dealershipService.findById(sale.getDealership().getId())
            .orElseThrow(() -> new IllegalArgumentException("Dealership not found with id: " + sale.getDealership().getId()));
        
        // Set all relationships
        sale.setCar(car);
        sale.setCustomer(customer);
        sale.setEmployee(employee);
        sale.setDealership(dealership);
        
        // Calculate profit if not set
        if (sale.getProfit() == null && car.getCostPrice() != null) {
            BigDecimal costPrice = BigDecimal.valueOf(car.getCostPrice());
            sale.setProfit(sale.getSalePrice().subtract(costPrice));
        }
        
        // Set sale date to today if not provided
        if (sale.getSaleDate() == null) {
            sale.setSaleDate(LocalDate.now());
        }
        
        // Save the sale
        Sale savedSale = saleRepository.save(sale);
        
        // Update car status to SOLD
        carService.updateCarStatus(car.getId(), Car.CarStatus.SOLD);
        
        return savedSale;
    }
    
    public Sale updateSale(Long id, Sale updatedSale) {
        Sale existingSale = getSaleById(id);
        
        // Only allow updating price and profit, not the car or customer
        existingSale.setSalePrice(updatedSale.getSalePrice());
        
        // Recalculate profit if cost price is available
        if (existingSale.getCar().getCostPrice() != null) {
            BigDecimal costPrice = BigDecimal.valueOf(existingSale.getCar().getCostPrice());
            existingSale.setProfit(updatedSale.getSalePrice().subtract(costPrice));
        } else {
            existingSale.setProfit(updatedSale.getProfit());
        }
        
        return saleRepository.save(existingSale);
    }
    
    @Transactional
    public void deleteSale(Long id) {
        Sale sale = getSaleById(id);
        
        // Set car back to AVAILABLE status
        carService.updateCarStatus(sale.getCar().getId(), Car.CarStatus.AVAILABLE);
        
        saleRepository.deleteById(id);
    }
    
    // Query methods
    public List<Sale> getSalesByEmployee(Long employeeId) {
        return saleRepository.findByEmployeeIdOrderBySaleDateDesc(employeeId);
    }
    
    public List<Sale> getSalesByDealership(Long dealershipId) {
        return saleRepository.findByDealershipIdOrderBySaleDateDesc(dealershipId);
    }
    
    public List<Sale> getSalesByCustomer(Long customerId) {
        return saleRepository.findByCustomerIdOrderBySaleDateDesc(customerId);
    }
    
    public List<Sale> getSalesInDateRange(LocalDate startDate, LocalDate endDate) {
        return saleRepository.findBySaleDateBetweenOrderBySaleDateDesc(startDate, endDate);
    }
    
    public List<Sale> getSalesByDealershipAndDateRange(Long dealershipId, LocalDate startDate, LocalDate endDate) {
        return saleRepository.findByDealershipIdAndSaleDateBetweenOrderBySaleDateDesc(dealershipId, startDate, endDate);
    }
    
    public List<Sale> getSalesByEmployeeAndDateRange(Long employeeId, LocalDate startDate, LocalDate endDate) {
        return saleRepository.findByEmployeeIdAndSaleDateBetweenOrderBySaleDateDesc(employeeId, startDate, endDate);
    }
    
    // Analytics methods
    public Long getTotalSalesCount() {
        return (long) saleRepository.findAll().size();
    }
    
    public BigDecimal getTotalProfit() {
        return saleRepository.findAll().stream()
            .map(Sale::getProfit)
            .filter(java.util.Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    public Long getSalesCountByDealership(Long dealershipId) {
        return saleRepository.countSalesByDealership(dealershipId);
    }
    
    public BigDecimal getTotalProfitByDealership(Long dealershipId) {
        return saleRepository.getTotalProfitByDealership(dealershipId);
    }
    
    public Long getSalesCountByEmployee(Long employeeId) {
        return saleRepository.countSalesByEmployee(employeeId);
    }
    
    public BigDecimal getTotalProfitByEmployee(Long employeeId) {
        return saleRepository.getTotalProfitByEmployee(employeeId);
    }
    
    // Current month analytics
    public Long getEmployeeSalesThisMonth(Long employeeId) {
        YearMonth currentMonth = YearMonth.now();
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();
        
        return saleRepository.countEmployeeSalesInMonth(employeeId, monthStart, monthEnd);
    }
    
    public BigDecimal getEmployeeProfitThisMonth(Long employeeId) {
        YearMonth currentMonth = YearMonth.now();
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();
        
        return saleRepository.getEmployeeProfitInMonth(employeeId, monthStart, monthEnd);
    }
    
    public Long getSalesCountInDateRange(LocalDate startDate, LocalDate endDate) {
        return saleRepository.countSalesInDateRange(startDate, endDate);
    }
    
    public BigDecimal getTotalProfitInDateRange(LocalDate startDate, LocalDate endDate) {
        return saleRepository.getTotalProfitInDateRange(startDate, endDate);
    }
}
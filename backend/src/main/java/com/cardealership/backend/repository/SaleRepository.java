package com.cardealership.backend.repository;

import com.cardealership.backend.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {
    
    // Find sales by employee
    List<Sale> findByEmployeeIdOrderBySaleDateDesc(Long employeeId);
    
    // Find sales by dealership
    List<Sale> findByDealershipIdOrderBySaleDateDesc(Long dealershipId);
    
    // Find sales by customer
    List<Sale> findByCustomerIdOrderBySaleDateDesc(Long customerId);
    
    // Find sales by date range
    List<Sale> findBySaleDateBetweenOrderBySaleDateDesc(LocalDate startDate, LocalDate endDate);
    
    // Find sales by dealership and date range
    List<Sale> findByDealershipIdAndSaleDateBetweenOrderBySaleDateDesc(
        Long dealershipId, LocalDate startDate, LocalDate endDate);
    
    // Find sales by employee and date range
    List<Sale> findByEmployeeIdAndSaleDateBetweenOrderBySaleDateDesc(
        Long employeeId, LocalDate startDate, LocalDate endDate);
    
    // Sales analytics queries
    
    // Total sales count by dealership
    @Query("SELECT COUNT(s) FROM Sale s WHERE s.dealership.id = :dealershipId")
    Long countSalesByDealership(@Param("dealershipId") Long dealershipId);
    
    // Total profit by dealership
    @Query("SELECT COALESCE(SUM(s.profit), 0) FROM Sale s WHERE s.dealership.id = :dealershipId")
    BigDecimal getTotalProfitByDealership(@Param("dealershipId") Long dealershipId);
    
    // Total sales count by employee
    @Query("SELECT COUNT(s) FROM Sale s WHERE s.employee.id = :employeeId")
    Long countSalesByEmployee(@Param("employeeId") Long employeeId);
    
    // Total profit by employee
    @Query("SELECT COALESCE(SUM(s.profit), 0) FROM Sale s WHERE s.employee.id = :employeeId")
    BigDecimal getTotalProfitByEmployee(@Param("employeeId") Long employeeId);
    
    // Sales count in date range
    @Query("SELECT COUNT(s) FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate")
    Long countSalesInDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    // Total profit in date range
    @Query("SELECT COALESCE(SUM(s.profit), 0) FROM Sale s WHERE s.saleDate BETWEEN :startDate AND :endDate")
    BigDecimal getTotalProfitInDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    // Employee performance for current month
    @Query("SELECT COUNT(s) FROM Sale s WHERE s.employee.id = :employeeId " +
           "AND s.saleDate >= :monthStart AND s.saleDate <= :monthEnd")
    Long countEmployeeSalesInMonth(@Param("employeeId") Long employeeId, 
                                   @Param("monthStart") LocalDate monthStart, 
                                   @Param("monthEnd") LocalDate monthEnd);
    
    // Employee profit for current month
    @Query("SELECT COALESCE(SUM(s.profit), 0) FROM Sale s WHERE s.employee.id = :employeeId " +
           "AND s.saleDate >= :monthStart AND s.saleDate <= :monthEnd")
    BigDecimal getEmployeeProfitInMonth(@Param("employeeId") Long employeeId,
                                        @Param("monthStart") LocalDate monthStart,
                                        @Param("monthEnd") LocalDate monthEnd);
}
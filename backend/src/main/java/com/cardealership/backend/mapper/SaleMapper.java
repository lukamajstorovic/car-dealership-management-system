package com.cardealership.backend.mapper;

import com.cardealership.backend.dto.SaleDto;
import com.cardealership.backend.model.Sale;

public class SaleMapper {
    
    public static SaleDto toDto(Sale sale) {
        if (sale == null) return null;
        
        SaleDto dto = new SaleDto();
        dto.setId(sale.getId());
        dto.setCarId(sale.getCar() != null ? sale.getCar().getId() : null);
        dto.setCar(sale.getCar() != null ? CarMapper.toDto(sale.getCar()) : null);
        dto.setCustomerId(sale.getCustomer() != null ? sale.getCustomer().getId() : null);
        dto.setCustomer(sale.getCustomer() != null ? CustomerMapper.toDto(sale.getCustomer()) : null);
        dto.setEmployeeId(sale.getEmployee() != null ? sale.getEmployee().getId() : null);
        dto.setEmployeeName(sale.getEmployee() != null ? sale.getEmployee().getFullName() : null);
        dto.setDealershipId(sale.getDealership() != null ? sale.getDealership().getId() : null);
        dto.setDealershipName(sale.getDealership() != null ? sale.getDealership().getName() : null);
        dto.setSalePrice(sale.getSalePrice());
        dto.setProfit(sale.getProfit());
        dto.setSaleDate(sale.getSaleDate());
        dto.setCreatedAt(sale.getCreatedAt());
        dto.setUpdatedAt(sale.getUpdatedAt());
        return dto;
    }
    
    public static Sale toEntity(SaleDto dto) {
        if (dto == null) return null;
        
        Sale sale = new Sale();
        sale.setId(dto.getId());
        sale.setSalePrice(dto.getSalePrice());
        sale.setProfit(dto.getProfit());
        sale.setSaleDate(dto.getSaleDate());
        // Note: Related entities (Car, Customer, Employee, Dealership) will be set in the service layer
        return sale;
    }
}
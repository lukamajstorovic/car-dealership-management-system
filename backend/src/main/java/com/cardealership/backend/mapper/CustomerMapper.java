package com.cardealership.backend.mapper;

import com.cardealership.backend.dto.CustomerDto;
import com.cardealership.backend.model.Customer;

public class CustomerMapper {
    
    public static CustomerDto toDto(Customer customer) {
        if (customer == null) return null;
        
        CustomerDto dto = new CustomerDto();
        dto.setId(customer.getId());
        dto.setName(customer.getName());
        dto.setPhone(customer.getPhone());
        dto.setEmail(customer.getEmail());
        dto.setAddress(customer.getAddress());
        dto.setCreatedAt(customer.getCreatedAt());
        dto.setUpdatedAt(customer.getUpdatedAt());
        return dto;
    }
    
    public static Customer toEntity(CustomerDto dto) {
        if (dto == null) return null;
        
        Customer customer = new Customer();
        customer.setId(dto.getId());
        customer.setName(dto.getName());
        customer.setPhone(dto.getPhone());
        customer.setEmail(dto.getEmail());
        customer.setAddress(dto.getAddress());
        return customer;
    }
}
package com.cardealership.backend.controller;

import com.cardealership.backend.dto.CustomerDto;
import com.cardealership.backend.mapper.CustomerMapper;
import com.cardealership.backend.model.Customer;
import com.cardealership.backend.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
    
    private final CustomerService customerService;
    
    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }
    
    // GET all customers
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<CustomerDto> getAllCustomers() {
        return customerService.getAllCustomers()
            .stream()
            .map(CustomerMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET customer by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<CustomerDto> getCustomerById(@PathVariable Long id) {
        Customer customer = customerService.getCustomerById(id);
        return ResponseEntity.ok(CustomerMapper.toDto(customer));
    }
    
    // CREATE new customer
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<CustomerDto> createCustomer(@Valid @RequestBody CustomerDto customerDto) {
        // Validate unique email and phone if provided
        if (customerDto.getEmail() != null && !customerDto.getEmail().trim().isEmpty()) {
            if (customerService.isEmailTaken(customerDto.getEmail(), null)) {
                throw new IllegalArgumentException("Email adresa je već u upotrebi");
            }
        }
        
        if (customerDto.getPhone() != null && !customerDto.getPhone().trim().isEmpty()) {
            if (customerService.isPhoneTaken(customerDto.getPhone(), null)) {
                throw new IllegalArgumentException("Broj telefona je već u upotrebi");
            }
        }
        
        Customer created = customerService.createCustomer(CustomerMapper.toEntity(customerDto));
        return ResponseEntity
            .created(URI.create("/api/customers/" + created.getId()))
            .body(CustomerMapper.toDto(created));
    }
    
    // UPDATE customer
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public ResponseEntity<CustomerDto> updateCustomer(@PathVariable Long id,
                                                     @Valid @RequestBody CustomerDto customerDto) {
        // Validate unique email and phone if provided
        if (customerDto.getEmail() != null && !customerDto.getEmail().trim().isEmpty()) {
            if (customerService.isEmailTaken(customerDto.getEmail(), id)) {
                throw new IllegalArgumentException("Email adresa je već u upotrebi");
            }
        }
        
        if (customerDto.getPhone() != null && !customerDto.getPhone().trim().isEmpty()) {
            if (customerService.isPhoneTaken(customerDto.getPhone(), id)) {
                throw new IllegalArgumentException("Broj telefona je već u upotrebi");
            }
        }
        
        Customer updated = customerService.updateCustomer(id, CustomerMapper.toEntity(customerDto));
        return ResponseEntity.ok(CustomerMapper.toDto(updated));
    }
    
    // DELETE customer
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }
    
    // SEARCH customers
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<CustomerDto> searchCustomers(@RequestParam(required = false) String query) {
        return customerService.searchCustomers(query)
            .stream()
            .map(CustomerMapper::toDto)
            .collect(Collectors.toList());
    }
    
    // GET customers with sales
    @GetMapping("/with-sales")
    @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
    public List<CustomerDto> getCustomersWithSales() {
        return customerService.getCustomersWithSales()
            .stream()
            .map(CustomerMapper::toDto)
            .collect(Collectors.toList());
    }
}
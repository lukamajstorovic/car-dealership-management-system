package com.cardealership.backend.service;

import com.cardealership.backend.model.Customer;
import com.cardealership.backend.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {
    
    private final CustomerRepository customerRepository;
    
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }
    
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }
    
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Kupac nije pronađen: " + id));
    }
    
    public Customer createCustomer(Customer customer) {
        customer.setId(null); // Ensure new customer
        return customerRepository.save(customer);
    }
    
    public Customer updateCustomer(Long id, Customer updatedCustomer) {
        Customer existingCustomer = getCustomerById(id);
        
        existingCustomer.setName(updatedCustomer.getName());
        existingCustomer.setPhone(updatedCustomer.getPhone());
        existingCustomer.setEmail(updatedCustomer.getEmail());
        existingCustomer.setAddress(updatedCustomer.getAddress());
        
        return customerRepository.save(existingCustomer);
    }
    
    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        
        // Check if customer has any sales before deleting
        if (customer.getSales() != null && !customer.getSales().isEmpty()) {
            throw new IllegalStateException("Ne možete obrisati kupca koji ima prodaje u sustavu");
        }
        
        customerRepository.deleteById(id);
    }
    
    // Search functionality
    public List<Customer> searchCustomers(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getAllCustomers();
        }
        return customerRepository.searchCustomers(query.trim());
    }
    
    public List<Customer> findCustomersByNameContaining(String name) {
        return customerRepository.findByNameContainingIgnoreCase(name);
    }
    
    public Customer findCustomerByPhone(String phone) {
        return customerRepository.findByPhone(phone).orElse(null);
    }
    
    public Customer findCustomerByEmail(String email) {
        return customerRepository.findByEmail(email).orElse(null);
    }
    
    public List<Customer> getCustomersWithSales() {
        return customerRepository.findCustomersWithSales();
    }
    
    // Validation methods
    public boolean isEmailTaken(String email, Long excludeCustomerId) {
        Customer existingCustomer = findCustomerByEmail(email);
        return existingCustomer != null && !existingCustomer.getId().equals(excludeCustomerId);
    }
    
    public boolean isPhoneTaken(String phone, Long excludeCustomerId) {
        Customer existingCustomer = findCustomerByPhone(phone);
        return existingCustomer != null && !existingCustomer.getId().equals(excludeCustomerId);
    }
}
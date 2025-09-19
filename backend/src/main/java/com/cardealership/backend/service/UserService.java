package com.cardealership.backend.service;

import com.cardealership.backend.model.User;
import com.cardealership.backend.model.Dealership;
import com.cardealership.backend.model.Role;
import com.cardealership.backend.repository.UserRepository;
import com.cardealership.backend.repository.DealershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService implements UserDetailsService {
    
    private final UserRepository userRepository;
    private final DealershipRepository dealershipRepository;
    
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));
    }
    
    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));
    }
    
    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
    }
    
    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }
    
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
    
    public User save(User user) {
        return userRepository.save(user);
    }
    
    // Employee Management Methods
    public List<User> getAllEmployees() {
        return userRepository.findAll();
    }
    
    public Page<User> getEmployees(Pageable pageable) {
        return userRepository.findAll(pageable);
    }
    
    public List<User> getEmployeesByDealership(Long dealershipId) {
        return userRepository.findByDealershipId(dealershipId);
    }
    
    public List<User> getEmployeesByRole(Role role) {
        return userRepository.findByRole(role);
    }
    
    public List<User> getEmployeesByManager(Long managerId) {
        return userRepository.findByManagerId(managerId);
    }
    
    public Optional<User> getEmployeeById(Long id) {
        return userRepository.findById(id);
    }
    
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
    
    public User assignEmployeeToDealership(Long employeeId, Long dealershipId) {
        User employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with id: " + employeeId));
        
        Dealership dealership = dealershipRepository.findById(dealershipId)
            .orElseThrow(() -> new IllegalArgumentException("Dealership not found with id: " + dealershipId));
        
        employee.setDealership(dealership);
        return userRepository.save(employee);
    }
    
    public User assignManager(Long employeeId, Long managerId) {
        User employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with id: " + employeeId));
        
        User manager = userRepository.findById(managerId)
            .orElseThrow(() -> new IllegalArgumentException("Manager not found with id: " + managerId));
        
        // Validate that manager has appropriate role
        if (manager.getRole() != Role.DEALERSHIP_MANAGER && 
            manager.getRole() != Role.REGIONAL_MANAGER && 
            manager.getRole() != Role.ADMIN) {
            throw new IllegalArgumentException("User with id " + managerId + " cannot be assigned as manager");
        }
        
        employee.setManager(manager);
        return userRepository.save(employee);
    }
    
    public User updateEmployeeDetails(Long id, User userDetails) {
        User employee = userRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with id: " + id));
        
        // Update basic info
        employee.setFirstName(userDetails.getFirstName());
        employee.setLastName(userDetails.getLastName());
        employee.setEmail(userDetails.getEmail());
        employee.setRole(userDetails.getRole());
        employee.setEnabled(userDetails.isEnabled());
        
        // Update employee-specific fields
        if (userDetails.getHireDate() != null) {
            employee.setHireDate(userDetails.getHireDate());
        }
        if (userDetails.getSalary() != null) {
            employee.setSalary(userDetails.getSalary());
        }
        if (userDetails.getEmployeeId() != null) {
            employee.setEmployeeId(userDetails.getEmployeeId());
        }
        
        return userRepository.save(employee);
    }
}
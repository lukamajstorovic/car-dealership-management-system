package com.cardealership.backend.controller;

import com.cardealership.backend.dto.UpdateUserRequest;
import com.cardealership.backend.dto.UserDto;
import com.cardealership.backend.mapper.UserMapper;
import com.cardealership.backend.model.Role;
import com.cardealership.backend.model.User;
import com.cardealership.backend.repository.UserRepository;
import com.cardealership.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Upravljanje korisnicima", description = "API za upravljanje korisnicima")
@SecurityRequirement(name = "Bearer autentifikacija")
public class UserController {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Dohvati sve korisnike (samo admin)")
    public ResponseEntity<List<UserDto>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : 
            Sort.by(sortBy).ascending();
            
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> users = userRepository.findAll(pageable);
        
        List<UserDto> userDtos = users.getContent().stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
                
        return ResponseEntity.ok(userDtos);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or #id == authentication.principal.id")
    @Operation(summary = "Dohvati korisnika po ID-u")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen s ID-om: " + id));
        return ResponseEntity.ok(userMapper.toDto(user));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ažuriraj korisnika (samo admin)")
    public ResponseEntity<UserDto> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request
    ) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen s ID-om: " + id));

        user.setEmail(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setRole(request.getRole());
        user.setEnabled(request.isEnabled());

        User updatedUser = userRepository.save(user);
        return ResponseEntity.ok(userMapper.toDto(updatedUser));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Obriši korisnika (samo admin)")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Korisnik nije pronađen s ID-om: " + id);
        }
        
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/by-role/{role}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SALESPERSON')")
    @Operation(summary = "Get users by role")
    public ResponseEntity<List<UserDto>> getUsersByRole(@PathVariable Role role) {
        List<User> users = userRepository.findByRole(role);
        List<UserDto> userDtos = users.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(userDtos);
    }

    @PostMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Toggle user enabled status (Admin only)")
    public ResponseEntity<UserDto> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen s ID-om: " + id));

        user.setEnabled(!user.isEnabled());
        User updatedUser = userRepository.save(user);
        
        return ResponseEntity.ok(userMapper.toDto(updatedUser));
    }
    
    // Employee Management Endpoints
    @GetMapping("/employees")
    @Operation(summary = "Get all employees", description = "Retrieve all employees with pagination")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Page<UserDto>> getAllEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "firstName") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                   Sort.by(sortBy).descending() : 
                   Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> employees = userService.getEmployees(pageable);
        Page<UserDto> employeeDtos = employees.map(userMapper::toDto);
        
        return ResponseEntity.ok(employeeDtos);
    }
    
    @GetMapping("/employees/by-dealership/{dealershipId}")
    @Operation(summary = "Get employees by dealership", description = "Retrieve all employees in a specific dealership")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<UserDto>> getEmployeesByDealership(@PathVariable Long dealershipId) {
        List<User> employees = userService.getEmployeesByDealership(dealershipId);
        List<UserDto> employeeDtos = employees.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(employeeDtos);
    }
    
    @GetMapping("/employees/by-manager/{managerId}")
    @Operation(summary = "Get employees by manager", description = "Retrieve all employees under a specific manager")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<UserDto>> getEmployeesByManager(@PathVariable Long managerId) {
        List<User> employees = userService.getEmployeesByManager(managerId);
        List<UserDto> employeeDtos = employees.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(employeeDtos);
    }
    
    @PostMapping("/employees/{employeeId}/assign-dealership/{dealershipId}")
    @Operation(summary = "Assign employee to dealership", description = "Assign an employee to a specific dealership")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER')")
    public ResponseEntity<UserDto> assignEmployeeToDealership(
            @PathVariable Long employeeId, 
            @PathVariable Long dealershipId) {
        try {
            User updatedEmployee = userService.assignEmployeeToDealership(employeeId, dealershipId);
            return ResponseEntity.ok(userMapper.toDto(updatedEmployee));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/employees/{employeeId}/assign-manager/{managerId}")
    @Operation(summary = "Assign manager to employee", description = "Assign a manager to an employee")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<UserDto> assignManager(
            @PathVariable Long employeeId, 
            @PathVariable Long managerId) {
        try {
            User updatedEmployee = userService.assignManager(employeeId, managerId);
            return ResponseEntity.ok(userMapper.toDto(updatedEmployee));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
package com.cardealership.backend.controller;

import com.cardealership.backend.model.Dealership;
import com.cardealership.backend.service.DealershipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dealerships")
@RequiredArgsConstructor
@Tag(name = "Dealership Management", description = "Operations for managing dealerships")
@SecurityRequirement(name = "bearerAuth")
public class DealershipController {
    
    private final DealershipService dealershipService;
    
    @GetMapping
    @Operation(summary = "Get all dealerships", description = "Retrieve all dealerships with optional pagination and filtering")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Page<Dealership>> getAllDealerships(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long regionId) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                   Sort.by(sortBy).descending() : 
                   Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Dealership> dealerships = dealershipService.searchDealerships(search, regionId, pageable);
        
        return ResponseEntity.ok(dealerships);
    }
    
    @GetMapping("/list")
    @Operation(summary = "Get all dealerships as list", description = "Retrieve all dealerships as a simple list")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<Dealership>> getAllDealershipsList() {
        List<Dealership> dealerships = dealershipService.getAllDealerships();
        return ResponseEntity.ok(dealerships);
    }
    
    @GetMapping("/by-region/{regionId}")
    @Operation(summary = "Get dealerships by region", description = "Retrieve all dealerships in a specific region")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<Dealership>> getDealershipsByRegion(@PathVariable Long regionId) {
        List<Dealership> dealerships = dealershipService.getDealershipsByRegion(regionId);
        return ResponseEntity.ok(dealerships);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get dealership by ID", description = "Retrieve a specific dealership by its ID")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Dealership> getDealershipById(@PathVariable Long id) {
        return dealershipService.getDealershipById(id)
                .map(dealership -> ResponseEntity.ok(dealership))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/{id}/with-employees")
    @Operation(summary = "Get dealership with employees", description = "Retrieve a dealership with its associated employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Dealership> getDealershipWithEmployees(@PathVariable Long id) {
        return dealershipService.getDealershipByIdWithEmployees(id)
                .map(dealership -> ResponseEntity.ok(dealership))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create dealership", description = "Create a new dealership")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER')")
    public ResponseEntity<Dealership> createDealership(@Valid @RequestBody Dealership dealership) {
        try {
            Dealership createdDealership = dealershipService.createDealership(dealership);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdDealership);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update dealership", description = "Update an existing dealership")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER')")
    public ResponseEntity<Dealership> updateDealership(@PathVariable Long id, @Valid @RequestBody Dealership dealershipDetails) {
        try {
            Dealership updatedDealership = dealershipService.updateDealership(id, dealershipDetails);
            return ResponseEntity.ok(updatedDealership);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete dealership", description = "Delete a dealership")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDealership(@PathVariable Long id) {
        try {
            dealershipService.deleteDealership(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
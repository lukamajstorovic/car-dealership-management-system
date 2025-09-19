package com.cardealership.backend.controller;

import com.cardealership.backend.model.Region;
import com.cardealership.backend.service.RegionService;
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
@RequestMapping("/api/regions")
@RequiredArgsConstructor
@Tag(name = "Region Management", description = "Operations for managing regions")
@SecurityRequirement(name = "bearerAuth")
public class RegionController {
    
    private final RegionService regionService;
    
    @GetMapping
    @Operation(summary = "Get all regions", description = "Retrieve all regions with optional pagination")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Page<Region>> getAllRegions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String search) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                   Sort.by(sortBy).descending() : 
                   Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Region> regions = regionService.searchRegions(search, pageable);
        
        return ResponseEntity.ok(regions);
    }
    
    @GetMapping("/list")
    @Operation(summary = "Get all regions as list", description = "Retrieve all regions as a simple list")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<List<Region>> getAllRegionsList() {
        List<Region> regions = regionService.getAllRegions();
        return ResponseEntity.ok(regions);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get region by ID", description = "Retrieve a specific region by its ID")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER')")
    public ResponseEntity<Region> getRegionById(@PathVariable Long id) {
        return regionService.getRegionById(id)
                .map(region -> ResponseEntity.ok(region))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/{id}/with-dealerships")
    @Operation(summary = "Get region with dealerships", description = "Retrieve a region with its associated dealerships")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGIONAL_MANAGER')")
    public ResponseEntity<Region> getRegionWithDealerships(@PathVariable Long id) {
        return regionService.getRegionByIdWithDealerships(id)
                .map(region -> ResponseEntity.ok(region))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create region", description = "Create a new region")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Region> createRegion(@Valid @RequestBody Region region) {
        try {
            Region createdRegion = regionService.createRegion(region);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdRegion);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update region", description = "Update an existing region")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Region> updateRegion(@PathVariable Long id, @Valid @RequestBody Region regionDetails) {
        try {
            Region updatedRegion = regionService.updateRegion(id, regionDetails);
            return ResponseEntity.ok(updatedRegion);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete region", description = "Delete a region")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteRegion(@PathVariable Long id) {
        try {
            regionService.deleteRegion(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
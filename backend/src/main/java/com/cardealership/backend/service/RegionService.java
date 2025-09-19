package com.cardealership.backend.service;

import com.cardealership.backend.model.Region;
import com.cardealership.backend.repository.RegionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class RegionService {
    
    private final RegionRepository regionRepository;
    
    public List<Region> getAllRegions() {
        return regionRepository.findAll();
    }
    
    public Page<Region> getRegions(Pageable pageable) {
        return regionRepository.findAll(pageable);
    }
    
    public Page<Region> searchRegions(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return regionRepository.findAll(pageable);
        }
        return regionRepository.findBySearchTerm(search.trim(), pageable);
    }
    
    public Optional<Region> getRegionById(Long id) {
        return regionRepository.findById(id);
    }
    
    public Optional<Region> getRegionByIdWithDealerships(Long id) {
        return regionRepository.findByIdWithDealerships(id);
    }
    
    public Region createRegion(Region region) {
        if (regionRepository.existsByName(region.getName())) {
            throw new IllegalArgumentException("Region with name '" + region.getName() + "' already exists");
        }
        return regionRepository.save(region);
    }
    
    public Region updateRegion(Long id, Region regionDetails) {
        Region region = regionRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Region not found with id: " + id));
        
        if (!region.getName().equals(regionDetails.getName()) && 
            regionRepository.existsByName(regionDetails.getName())) {
            throw new IllegalArgumentException("Region with name '" + regionDetails.getName() + "' already exists");
        }
        
        region.setName(regionDetails.getName());
        region.setDescription(regionDetails.getDescription());
        
        return regionRepository.save(region);
    }
    
    public void deleteRegion(Long id) {
        if (!regionRepository.existsById(id)) {
            throw new IllegalArgumentException("Region not found with id: " + id);
        }
        regionRepository.deleteById(id);
    }
    
    public boolean existsByName(String name) {
        return regionRepository.existsByName(name);
    }
}
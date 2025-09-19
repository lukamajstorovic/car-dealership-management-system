package com.cardealership.backend.service;

import com.cardealership.backend.model.Dealership;
import com.cardealership.backend.model.Region;
import com.cardealership.backend.repository.DealershipRepository;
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
public class DealershipService {
    
    private final DealershipRepository dealershipRepository;
    private final RegionRepository regionRepository;
    
    public List<Dealership> getAllDealerships() {
        return dealershipRepository.findAll();
    }
    
    public Page<Dealership> getDealerships(Pageable pageable) {
        return dealershipRepository.findAll(pageable);
    }
    
    public List<Dealership> getDealershipsByRegion(Long regionId) {
        return dealershipRepository.findByRegionId(regionId);
    }
    
    public Page<Dealership> searchDealerships(String search, Long regionId, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            if (regionId != null) {
                return dealershipRepository.findAll(pageable);
            }
            return dealershipRepository.findAll(pageable);
        }
        
        if (regionId != null) {
            return dealershipRepository.findByRegionIdAndSearchTerm(regionId, search.trim(), pageable);
        }
        
        return dealershipRepository.findBySearchTerm(search.trim(), pageable);
    }
    
    public Optional<Dealership> getDealershipById(Long id) {
        return dealershipRepository.findById(id);
    }
    
    public Optional<Dealership> findById(Long id) {
        return dealershipRepository.findById(id);
    }
    
    public Optional<Dealership> getDealershipByIdWithEmployees(Long id) {
        return dealershipRepository.findByIdWithEmployees(id);
    }
    
    public Dealership createDealership(Dealership dealership) {
        Region region = regionRepository.findById(dealership.getRegion().getId())
            .orElseThrow(() -> new IllegalArgumentException("Region not found with id: " + dealership.getRegion().getId()));
        
        if (dealershipRepository.existsByNameAndRegionId(dealership.getName(), region.getId())) {
            throw new IllegalArgumentException("Dealership with name '" + dealership.getName() + "' already exists in this region");
        }
        
        dealership.setRegion(region);
        return dealershipRepository.save(dealership);
    }
    
    public Dealership updateDealership(Long id, Dealership dealershipDetails) {
        Dealership dealership = dealershipRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Dealership not found with id: " + id));
        
        Region region = regionRepository.findById(dealershipDetails.getRegion().getId())
            .orElseThrow(() -> new IllegalArgumentException("Region not found with id: " + dealershipDetails.getRegion().getId()));
        
        if (!dealership.getName().equals(dealershipDetails.getName()) && 
            dealershipRepository.existsByNameAndRegionId(dealershipDetails.getName(), region.getId())) {
            throw new IllegalArgumentException("Dealership with name '" + dealershipDetails.getName() + "' already exists in this region");
        }
        
        dealership.setName(dealershipDetails.getName());
        dealership.setAddress(dealershipDetails.getAddress());
        dealership.setPhoneNumber(dealershipDetails.getPhoneNumber());
        dealership.setManagerEmail(dealershipDetails.getManagerEmail());
        dealership.setRegion(region);
        
        return dealershipRepository.save(dealership);
    }
    
    public void deleteDealership(Long id) {
        if (!dealershipRepository.existsById(id)) {
            throw new IllegalArgumentException("Dealership not found with id: " + id);
        }
        dealershipRepository.deleteById(id);
    }
}
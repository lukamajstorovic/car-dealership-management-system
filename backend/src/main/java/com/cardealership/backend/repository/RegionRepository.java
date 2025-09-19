package com.cardealership.backend.repository;

import com.cardealership.backend.model.Region;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RegionRepository extends JpaRepository<Region, Long> {
    
    Optional<Region> findByName(String name);
    
    boolean existsByName(String name);
    
    @Query("SELECT r FROM Region r WHERE " +
           "LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(r.description) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Region> findBySearchTerm(@Param("search") String search, Pageable pageable);
    
    @Query("SELECT r FROM Region r LEFT JOIN FETCH r.dealerships WHERE r.id = :id")
    Optional<Region> findByIdWithDealerships(@Param("id") Long id);
}
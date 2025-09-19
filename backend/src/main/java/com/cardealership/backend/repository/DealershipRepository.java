package com.cardealership.backend.repository;

import com.cardealership.backend.model.Dealership;
import com.cardealership.backend.model.Region;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DealershipRepository extends JpaRepository<Dealership, Long> {
    
    List<Dealership> findByRegion(Region region);
    
    List<Dealership> findByRegionId(Long regionId);
    
    @Query("SELECT d FROM Dealership d WHERE " +
           "LOWER(d.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.address) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Dealership> findBySearchTerm(@Param("search") String search, Pageable pageable);
    
    @Query("SELECT d FROM Dealership d WHERE d.region.id = :regionId AND " +
           "(LOWER(d.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.address) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Dealership> findByRegionIdAndSearchTerm(@Param("regionId") Long regionId, 
                                                  @Param("search") String search, 
                                                  Pageable pageable);
    
    @Query("SELECT d FROM Dealership d LEFT JOIN FETCH d.employees WHERE d.id = :id")
    Optional<Dealership> findByIdWithEmployees(@Param("id") Long id);
    
    boolean existsByNameAndRegionId(String name, Long regionId);
}
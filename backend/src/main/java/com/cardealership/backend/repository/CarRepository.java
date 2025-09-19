package com.cardealership.backend.repository;

import com.cardealership.backend.model.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {
    
    // Find cars by status
    List<Car> findByStatusOrderByIdDesc(Car.CarStatus status);
    
    // Find cars by dealership
    List<Car> findByDealershipIdOrderByIdDesc(Long dealershipId);
    
    // Find available cars by dealership
    List<Car> findByDealershipIdAndStatusOrderByIdDesc(Long dealershipId, Car.CarStatus status);
    
    // Find cars by brand and model
    @Query("SELECT c FROM Car c WHERE LOWER(c.brand) LIKE LOWER(CONCAT('%', :brand, '%')) " +
           "AND LOWER(c.model) LIKE LOWER(CONCAT('%', :model, '%'))")
    List<Car> findByBrandAndModelContainingIgnoreCase(@Param("brand") String brand, @Param("model") String model);
    
    // Search cars by multiple criteria
    @Query("SELECT c FROM Car c WHERE " +
           "(:brand IS NULL OR LOWER(c.brand) LIKE LOWER(CONCAT('%', :brand, '%'))) AND " +
           "(:model IS NULL OR LOWER(c.model) LIKE LOWER(CONCAT('%', :model, '%'))) AND " +
           "(:yearFrom IS NULL OR c.year >= :yearFrom) AND " +
           "(:yearTo IS NULL OR c.year <= :yearTo) AND " +
           "(:priceFrom IS NULL OR c.price >= :priceFrom) AND " +
           "(:priceTo IS NULL OR c.price <= :priceTo) AND " +
           "(:dealershipId IS NULL OR c.dealership.id = :dealershipId) AND " +
           "(:status IS NULL OR c.status = :status)")
    List<Car> findCarsWithFilters(@Param("brand") String brand,
                                  @Param("model") String model,
                                  @Param("yearFrom") Integer yearFrom,
                                  @Param("yearTo") Integer yearTo,
                                  @Param("priceFrom") Double priceFrom,
                                  @Param("priceTo") Double priceTo,
                                  @Param("dealershipId") Long dealershipId,
                                  @Param("status") Car.CarStatus status);
    
    // Count cars by status
    Long countByStatus(Car.CarStatus status);
    
    // Count cars by dealership and status
    Long countByDealershipIdAndStatus(Long dealershipId, Car.CarStatus status);
}

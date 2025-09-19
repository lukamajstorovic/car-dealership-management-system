package com.cardealership.backend.controller;

import com.cardealership.backend.dto.CarDto;
import com.cardealership.backend.mapper.CarMapper;
import com.cardealership.backend.model.Car;
import com.cardealership.backend.model.Car.CarStatus;
import com.cardealership.backend.model.Dealership;
import com.cardealership.backend.service.CarService;
import com.cardealership.backend.service.DealershipService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cars")
public class CarController {
   private final CarService carService;
   private final DealershipService dealershipService;
   public CarController(CarService carService, DealershipService dealershipService) {
      this.carService = carService;
      this.dealershipService = dealershipService;
   }
   @GetMapping
   public List<CarDto> getAllCars() {
      return carService.getAll()
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // GET car by ID
   @GetMapping("/{id}")
   public ResponseEntity<CarDto> getCarById(@PathVariable Long id) {
      Car car = carService.getById(id);
      return ResponseEntity.ok(CarMapper.toDto(car));
   }
   
   // CREATE new car
   @PostMapping
   @PreAuthorize("hasAnyRole('ADMIN', 'DEALERSHIP_MANAGER')")
   public ResponseEntity<CarDto> createCar(@Valid @RequestBody CarDto carDto) {
      Car carEntity = CarMapper.toEntity(carDto);
      
      // Set dealership relationship
      if (carDto.getDealershipId() != null) {
         Dealership dealership = dealershipService.findById(carDto.getDealershipId())
            .orElseThrow(() -> new IllegalArgumentException("Dealership not found with id: " + carDto.getDealershipId()));
         carEntity.setDealership(dealership);
      }
      
      Car created = carService.create(carEntity);
      return ResponseEntity
         .created(URI.create("/api/cars/" + created.getId()))
         .body(CarMapper.toDto(created));
   }
   
   // UPDATE car
   @PutMapping("/{id}")
   @PreAuthorize("hasAnyRole('ADMIN', 'DEALERSHIP_MANAGER')")
   public ResponseEntity<CarDto> updateCar(@PathVariable Long id,
                                           @Valid @RequestBody CarDto carDto) {
      Car carEntity = CarMapper.toEntity(carDto);
      
      // Set dealership relationship
      if (carDto.getDealershipId() != null) {
         Dealership dealership = dealershipService.findById(carDto.getDealershipId())
            .orElseThrow(() -> new IllegalArgumentException("Dealership not found with id: " + carDto.getDealershipId()));
         carEntity.setDealership(dealership);
      }
      
      Car updated = carService.update(id, carEntity);
      return ResponseEntity.ok(CarMapper.toDto(updated));
   }
   
   // DELETE car
   @DeleteMapping("/{id}")
   @PreAuthorize("hasRole('ADMIN')")
   public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
      carService.delete(id);
      return ResponseEntity.noContent().build();
   }
   
   // Sales-related endpoints
   
   // GET available cars
   @GetMapping("/available")
   @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
   public List<CarDto> getAvailableCars() {
      return carService.getAvailableCars()
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // GET cars by status
   @GetMapping("/status/{status}")
   @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
   public List<CarDto> getCarsByStatus(@PathVariable CarStatus status) {
      return carService.getCarsByStatus(status)
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // GET cars by dealership
   @GetMapping("/dealership/{dealershipId}")
   @PreAuthorize("hasAnyRole('ADMIN', 'DEALERSHIP_MANAGER', 'SALESPERSON')")
   public List<CarDto> getCarsByDealership(@PathVariable Long dealershipId) {
      return carService.getCarsByDealership(dealershipId)
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // GET available cars by dealership
   @GetMapping("/dealership/{dealershipId}/available")
   @PreAuthorize("hasAnyRole('ADMIN', 'DEALERSHIP_MANAGER', 'SALESPERSON')")
   public List<CarDto> getAvailableCarsByDealership(@PathVariable Long dealershipId) {
      return carService.getAvailableCarsByDealership(dealershipId)
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // UPDATE car status
   @PatchMapping("/{id}/status")
   @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
   public ResponseEntity<CarDto> updateCarStatus(@PathVariable Long id, @RequestParam CarStatus status) {
      Car updated = carService.updateCarStatus(id, status);
      return ResponseEntity.ok(CarMapper.toDto(updated));
   }
   
   // SEARCH cars with filters
   @GetMapping("/search")
   @PreAuthorize("hasAnyRole('ADMIN', 'SALESPERSON')")
   public List<CarDto> searchCars(
         @RequestParam(required = false) String brand,
         @RequestParam(required = false) String model,
         @RequestParam(required = false) Integer yearFrom,
         @RequestParam(required = false) Integer yearTo,
         @RequestParam(required = false) Double priceFrom,
         @RequestParam(required = false) Double priceTo,
         @RequestParam(required = false) Long dealershipId,
         @RequestParam(required = false) CarStatus status) {
      
      return carService.searchCars(brand, model, yearFrom, yearTo, priceFrom, priceTo, dealershipId, status)
         .stream()
         .map(CarMapper::toDto)
         .collect(Collectors.toList());
   }
   
   // GET car statistics
   @GetMapping("/statistics")
   @PreAuthorize("hasAnyRole('ADMIN', 'DEALERSHIP_MANAGER')")
   public ResponseEntity<CarStatisticsDto> getCarStatistics() {
      Long availableCount = carService.getAvailableCarCount();
      Long soldCount = carService.getSoldCarCount();
      Long totalCount = availableCount + soldCount;
      
      CarStatisticsDto stats = new CarStatisticsDto();
      stats.setTotalCars(totalCount);
      stats.setAvailableCars(availableCount);
      stats.setSoldCars(soldCount);
      
      return ResponseEntity.ok(stats);
   }
   
   // Car statistics DTO
   public static class CarStatisticsDto {
      private Long totalCars;
      private Long availableCars;
      private Long soldCars;
      
      public Long getTotalCars() { return totalCars; }
      public void setTotalCars(Long totalCars) { this.totalCars = totalCars; }
      
      public Long getAvailableCars() { return availableCars; }
      public void setAvailableCars(Long availableCars) { this.availableCars = availableCars; }
      
      public Long getSoldCars() { return soldCars; }
      public void setSoldCars(Long soldCars) { this.soldCars = soldCars; }
   }
}

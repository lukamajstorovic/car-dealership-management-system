package com.cardealership.backend.service;

import com.cardealership.backend.model.Car;
import com.cardealership.backend.repository.CarRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CarService {
   
   private final CarRepository carRepository;
   
   public CarService(CarRepository carRepository) {
      this.carRepository = carRepository;
   }
   
   public List<Car> getAll() {
      return carRepository.findAll();
   }
   
   public Car getById(Long id) {
      return carRepository.findById(id)
         .orElseThrow(() -> new IllegalArgumentException("Car not found: " + id));
   }
   
   public Car create(Car car) {
      car.setId(null);
      return carRepository.save(car);
   }
   
   public Car update(Long id, Car updated) {
      Car existing = getById(id);
      existing.setBrand(updated.getBrand());
      existing.setModel(updated.getModel());
      existing.setYear(updated.getYear());
      existing.setPrice(updated.getPrice());
      existing.setStatus(updated.getStatus());
      existing.setCostPrice(updated.getCostPrice());
      existing.setDateAcquired(updated.getDateAcquired());
      existing.setMileage(updated.getMileage());
      existing.setColor(updated.getColor());
      existing.setDealership(updated.getDealership());
      return carRepository.save(existing);
   }
   
   public void delete(Long id) {
      Car car = getById(id);
      
      // Check if car has been sold before deleting
      if (car.getStatus() == Car.CarStatus.SOLD) {
         throw new IllegalStateException("Ne možete obrisati prodano vozilo");
      }
      
      carRepository.deleteById(id);
   }
   
   // Sales-related methods
   
   public List<Car> getAvailableCars() {
      return carRepository.findByStatusOrderByIdDesc(Car.CarStatus.AVAILABLE);
   }
   
   public List<Car> getCarsByStatus(Car.CarStatus status) {
      return carRepository.findByStatusOrderByIdDesc(status);
   }
   
   public List<Car> getCarsByDealership(Long dealershipId) {
      return carRepository.findByDealershipIdOrderByIdDesc(dealershipId);
   }
   
   public List<Car> getAvailableCarsByDealership(Long dealershipId) {
      return carRepository.findByDealershipIdAndStatusOrderByIdDesc(dealershipId, Car.CarStatus.AVAILABLE);
   }
   
   public Car updateCarStatus(Long id, Car.CarStatus status) {
      Car car = getById(id);
      car.setStatus(status);
      return carRepository.save(car);
   }
   
   public List<Car> searchCars(String brand, String model, Integer yearFrom, Integer yearTo, 
                              Double priceFrom, Double priceTo, Long dealershipId, Car.CarStatus status) {
      return carRepository.findCarsWithFilters(brand, model, yearFrom, yearTo, priceFrom, priceTo, dealershipId, status);
   }
   
   // Statistics methods
   
   public Long getCarCountByStatus(Car.CarStatus status) {
      return carRepository.countByStatus(status);
   }
   
   public Long getCarCountByDealershipAndStatus(Long dealershipId, Car.CarStatus status) {
      return carRepository.countByDealershipIdAndStatus(dealershipId, status);
   }
   
   public Long getAvailableCarCount() {
      return getCarCountByStatus(Car.CarStatus.AVAILABLE);
   }
   
   public Long getSoldCarCount() {
      return getCarCountByStatus(Car.CarStatus.SOLD);
   }
}

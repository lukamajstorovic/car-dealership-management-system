package com.cardealership.backend.mapper;

import com.cardealership.backend.dto.CarDto;
import com.cardealership.backend.model.Car;

public class CarMapper {
   
   public static CarDto toDto(Car car) {
      if (car == null) return null;
      
      CarDto dto = new CarDto();
      dto.setId(car.getId());
      dto.setBrand(car.getBrand());
      dto.setModel(car.getModel());
      dto.setYear(car.getYear());
      dto.setPrice(car.getPrice());
      dto.setStatus(car.getStatus());
      dto.setCostPrice(car.getCostPrice());
      dto.setDateAcquired(car.getDateAcquired());
      dto.setMileage(car.getMileage());
      dto.setColor(car.getColor());
      dto.setDealershipId(car.getDealership() != null ? car.getDealership().getId() : null);
      dto.setDealershipName(car.getDealership() != null ? car.getDealership().getName() : null);
      return dto;
   }
   
   public static Car toEntity(CarDto dto) {
      if (dto == null) return null;
      
      Car car = new Car();
      car.setId(dto.getId());
      car.setBrand(dto.getBrand());
      car.setModel(dto.getModel());
      car.setYear(dto.getYear());
      car.setPrice(dto.getPrice());
      car.setStatus(dto.getStatus() != null ? dto.getStatus() : Car.CarStatus.AVAILABLE);
      car.setCostPrice(dto.getCostPrice());
      car.setDateAcquired(dto.getDateAcquired());
      car.setMileage(dto.getMileage());
      car.setColor(dto.getColor());
      // Note: Dealership will be set in the service layer
      return car;
   }
}

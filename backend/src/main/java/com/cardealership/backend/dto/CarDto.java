package com.cardealership.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import com.cardealership.backend.model.Car.CarStatus;

import java.time.LocalDate;

@Data
public class CarDto {
   private Long id;
   @NotBlank(message = "Marka je obavezna")
   private String brand;
   @NotBlank(message = "Model je obavezan")
   private String model;
   @NotNull(message = "Godina je obavezna")
   @Min(value = 1886, message = "Godina mora biti valjana (>= 1886)") // 1886 = prvi automobil
   private Integer year;
   @NotNull(message = "Cijena je obavezna")
   @Min(value = 0, message = "Cijena mora biti pozitivna")
   private Double price;
   private CarStatus status;
   @Min(value = 0, message = "Nabavna cijena mora biti pozitivna")
   private Double costPrice;
   private LocalDate dateAcquired;
   @Min(value = 0, message = "Kilometraža mora biti pozitivna")
   private Integer mileage;
   private String color;
   @NotNull(message = "Zastupstvo je obavezno")
   private Long dealershipId;
   private String dealershipName;
}

package com.cardealership.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "cars")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Car {
   
   public enum CarStatus {
      AVAILABLE, SOLD, RESERVED
   }
   
   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;
   
   @Column(nullable = false)
   private String brand;
   
   @Column(nullable = false)
   private String model;
   
   private Integer year;
   
   private Double price;
   
   @Enumerated(EnumType.STRING)
   @Column(nullable = false)
   @Builder.Default
   private CarStatus status = CarStatus.AVAILABLE;
   
   @Column(name = "cost_price")
   private Double costPrice;
   
   @Column(name = "date_acquired")
   private LocalDate dateAcquired;
   
   private Integer mileage;
   
   private String color;
   
   @ManyToOne(fetch = FetchType.EAGER)
   @JoinColumn(name = "dealership_id", nullable = false)
   @NotNull(message = "Poslovnica je obavezna")
   private Dealership dealership;
   
   @OneToMany(mappedBy = "car", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
   @JsonIgnore
   private List<Sale> sales;
}

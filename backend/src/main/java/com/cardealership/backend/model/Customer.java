package com.cardealership.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    @NotBlank(message = "Ime je obavezno")
    @Size(min = 2, max = 100, message = "Ime mora imati između 2 i 100 znakova")
    private String name;
    
    @Column(name = "phone_number")
    @Size(max = 20, message = "Broj telefona ne smije biti duži od 20 znakova")
    private String phone;
    
    @Email(message = "Email adresa mora biti valjana")
    @Size(max = 100, message = "Email ne smije biti duži od 100 znakova")
    private String email;
    
    @Column(length = 500)
    @Size(max = 500, message = "Adresa ne smije biti duža od 500 znakova")
    private String address;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Sale> sales;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
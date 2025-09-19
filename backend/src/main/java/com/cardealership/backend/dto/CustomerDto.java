package com.cardealership.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CustomerDto {
    private Long id;
    
    @NotBlank(message = "Ime je obavezno")
    @Size(min = 2, max = 100, message = "Ime mora imati između 2 i 100 znakova")
    private String name;
    
    @Size(max = 20, message = "Broj telefona ne smije biti duži od 20 znakova")
    private String phone;
    
    @Email(message = "Email adresa mora biti valjana")
    @Size(max = 100, message = "Email ne smije biti duži od 100 znakova")
    private String email;
    
    @Size(max = 500, message = "Adresa ne smije biti duža od 500 znakova")
    private String address;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
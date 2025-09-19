package com.cardealership.backend.dto;

import com.cardealership.backend.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    
    @NotBlank(message = "Korisničko ime je obavezno")
    @Size(min = 3, max = 50, message = "Korisničko ime mora imati između 3 i 50 znakova")
    private String username;
    
    @Email(message = "Email mora biti valjan")
    @NotBlank(message = "Email je obavezan")
    private String email;
    
    @NotBlank(message = "Lozinka je obavezna")
    @Size(min = 8, message = "Lozinka mora imati najmanje 8 znakova")
    private String password;
    
    @NotBlank(message = "Ime je obavezno")
    private String firstName;
    
    @NotBlank(message = "Prezime je obavezno")
    private String lastName;
    
    @NotNull(message = "Uloga je obavezna")
    private Role role;
}
package com.cardealership.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LoginRequest {
    
    @NotBlank(message = "Korisničko ime je obavezno")
    private String username;
    
    @NotBlank(message = "Lozinka je obavezna")
    private String password;
}
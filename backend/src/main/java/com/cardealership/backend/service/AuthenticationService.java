package com.cardealership.backend.service;

import com.cardealership.backend.dto.AuthenticationResponse;
import com.cardealership.backend.dto.LoginRequest;
import com.cardealership.backend.dto.RegisterRequest;
import com.cardealership.backend.model.LoginHistory;
import com.cardealership.backend.model.User;

import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final SessionService sessionService;
    private final LoginHistoryService loginHistoryService;

    public AuthenticationResponse register(RegisterRequest request) {
        // Check if user already exists
        if (userService.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Korisničko ime već postoji");
        }
        
        if (userService.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email već postoji");
        }

        var user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(request.getRole())
                .build();

        var savedUser = userService.save(user);
        var jwtToken = jwtService.generateToken(user);
        var refreshToken = jwtService.generateRefreshToken(user);
        
        // Create session
        String sessionId = sessionService.createSession(savedUser);
        
        // Record successful registration/login
        loginHistoryService.recordSuccessfulLogin(savedUser, sessionId);

        return AuthenticationResponse.builder()
                .accessToken(jwtToken)
                .refreshToken(refreshToken)
                .user(mapToUserDto(savedUser))
                .build();
    }

    public AuthenticationResponse authenticate(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );

            var user = userService.findByUsername(request.getUsername());
            
            // Create session
            String sessionId = sessionService.createSession(user);
            
            // Record successful login
            loginHistoryService.recordSuccessfulLogin(user, sessionId);
            
            var jwtToken = jwtService.generateToken(user);
            var refreshToken = jwtService.generateRefreshToken(user);

            return AuthenticationResponse.builder()
                    .accessToken(jwtToken)
                    .refreshToken(refreshToken)
                    .user(mapToUserDto(user))
                    .build();
        } catch (Exception e) {
            // Record failed login attempt
            loginHistoryService.recordFailedLogin(
                request.getUsername(), 
                LoginHistory.LoginType.FAILED_INVALID_CREDENTIALS,
                e.getMessage()
            );
            throw e; // Re-throw the exception
        }
    }

    public AuthenticationResponse refreshToken(String refreshToken) {
        final String authHeader = refreshToken;
        final String jwt;
        final String username;

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Nevaljan refresh token");
        }

        jwt = authHeader.substring(7);
        username = jwtService.extractUsername(jwt);

        if (username != null) {
            var user = userService.findByUsername(username);

            if (jwtService.isTokenValid(jwt, user)) {
                var accessToken = jwtService.generateToken(user);
                var newRefreshToken = jwtService.generateRefreshToken(user);

                return AuthenticationResponse.builder()
                        .accessToken(accessToken)
                        .refreshToken(newRefreshToken)
                        .user(mapToUserDto(user))
                        .build();
            }
        }

        throw new RuntimeException("Invalid refresh token");
    }

    private AuthenticationResponse.UserDto mapToUserDto(User user) {
        return AuthenticationResponse.UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .fullName(user.getFullName())
                .build();
    }
}
package com.cardealership.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "login_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginHistory {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @Column(name = "username", nullable = false)
    private String username;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "login_type", nullable = false)
    private LoginType loginType;
    
    @Column(name = "ip_address")
    private String ipAddress;
    
    @Column(name = "user_agent", length = 500)
    private String userAgent;
    
    @Column(name = "failure_reason")
    private String failureReason;
    
    @Column(name = "login_time", nullable = false)
    private LocalDateTime loginTime;
    
    @Column(name = "session_id")
    private String sessionId;
    
    @PrePersist
    protected void onCreate() {
        if (loginTime == null) {
            loginTime = LocalDateTime.now();
        }
    }
    
    public enum LoginType {
        SUCCESS,
        FAILED_INVALID_CREDENTIALS,
        FAILED_ACCOUNT_DISABLED,
        FAILED_ACCOUNT_LOCKED,
        FAILED_ACCOUNT_EXPIRED,
        FAILED_CREDENTIALS_EXPIRED,
        FAILED_OTHER
    }
}
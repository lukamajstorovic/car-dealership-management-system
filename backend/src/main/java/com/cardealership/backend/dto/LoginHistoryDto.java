package com.cardealership.backend.dto;

import com.cardealership.backend.model.LoginHistory;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginHistoryDto {
    private Long id;
    private Long userId;
    private String username;
    private String loginType;
    private String ipAddress;
    private String userAgent;
    private String failureReason;
    private LocalDateTime loginTime;
    private String sessionId;
    private Boolean isActive;
    
    // Helper fields for UI
    private String loginTypeDisplay;
    private String timeAgo;
    private String location; // Could be derived from IP
    private String device;   // Could be parsed from user agent
    
    public static LoginHistoryDto fromEntity(LoginHistory loginHistory) {
        return LoginHistoryDto.builder()
            .id(loginHistory.getId())
            .userId(loginHistory.getUser() != null ? loginHistory.getUser().getId() : null)
            .username(loginHistory.getUsername())
            .loginType(loginHistory.getLoginType().name())
            .loginTypeDisplay(getLoginTypeDisplay(loginHistory.getLoginType()))
            .ipAddress(loginHistory.getIpAddress())
            .userAgent(loginHistory.getUserAgent())
            .failureReason(loginHistory.getFailureReason())
            .loginTime(loginHistory.getLoginTime())
            .sessionId(loginHistory.getSessionId())
            .isActive(loginHistory.getLoginType() == LoginHistory.LoginType.SUCCESS)
            .device(parseDeviceFromUserAgent(loginHistory.getUserAgent()))
            .build();
    }
    
    private static String getLoginTypeDisplay(LoginHistory.LoginType loginType) {
        switch (loginType) {
            case SUCCESS:
                return "Uspješna prijava";
            case FAILED_INVALID_CREDENTIALS:
                return "Neispravni podaci";
            case FAILED_ACCOUNT_DISABLED:
                return "Račun onemogućen";
            case FAILED_ACCOUNT_LOCKED:
                return "Račun zaključan";
            case FAILED_ACCOUNT_EXPIRED:
                return "Račun istekao";
            case FAILED_CREDENTIALS_EXPIRED:
                return "Podaci istekli";
            case FAILED_OTHER:
                return "Neuspješna prijava";
            default:
                return loginType.name();
        }
    }
    
    private static String parseDeviceFromUserAgent(String userAgent) {
        if (userAgent == null) return "Nepoznato";
        
        if (userAgent.contains("Mobile") || userAgent.contains("Android") || userAgent.contains("iPhone")) {
            return "Mobilni";
        } else if (userAgent.contains("Tablet") || userAgent.contains("iPad")) {
            return "Tablet";
        } else {
            return "Računalo";
        }
    }
}
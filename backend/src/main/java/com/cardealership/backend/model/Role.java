package com.cardealership.backend.model;

public enum Role {
    ADMIN("Administrator"),
    REGIONAL_MANAGER("Regional Manager"),
    DEALERSHIP_MANAGER("Dealership Manager"),
    SALESPERSON("Sales Person"),
    CUSTOMER("Customer");
    
    private final String displayName;
    
    Role(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}
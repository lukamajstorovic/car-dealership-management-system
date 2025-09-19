package com.cardealership.backend.repository;

import com.cardealership.backend.model.Role;
import com.cardealership.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);
    
    List<User> findByRole(Role role);
    
    List<User> findByIsEnabledTrue();
    
    List<User> findByDealershipId(Long dealershipId);
    
    List<User> findByManagerId(Long managerId);
    
    boolean existsByEmployeeId(String employeeId);
}
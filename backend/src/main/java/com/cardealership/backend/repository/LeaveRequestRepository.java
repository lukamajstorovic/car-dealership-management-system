package com.cardealership.backend.repository;

import com.cardealership.backend.model.LeaveRequest;
import com.cardealership.backend.model.LeaveRequest.LeaveRequestStatus;
import com.cardealership.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    
    List<LeaveRequest> findByRequesterOrderByRequestedAtDesc(User requester);
    
    Page<LeaveRequest> findByRequesterOrderByRequestedAtDesc(User requester, Pageable pageable);
    
    List<LeaveRequest> findByStatusOrderByRequestedAtDesc(LeaveRequestStatus status);
    
    Page<LeaveRequest> findByStatusOrderByRequestedAtDesc(LeaveRequestStatus status, Pageable pageable);
    
    Page<LeaveRequest> findAllByOrderByRequestedAtDesc(Pageable pageable);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.dealership.id = :dealershipId ORDER BY lr.requestedAt DESC")
    List<LeaveRequest> findByDealershipId(@Param("dealershipId") Long dealershipId);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.dealership.id = :dealershipId ORDER BY lr.requestedAt DESC")
    Page<LeaveRequest> findByDealershipId(@Param("dealershipId") Long dealershipId, Pageable pageable);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.dealership.region.id = :regionId ORDER BY lr.requestedAt DESC")
    List<LeaveRequest> findByRegionId(@Param("regionId") Long regionId);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester.dealership.region.id = :regionId ORDER BY lr.requestedAt DESC")
    Page<LeaveRequest> findByRegionId(@Param("regionId") Long regionId, Pageable pageable);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.requester = :requester AND lr.status = 'APPROVED' AND " +
           "((lr.startDate <= :endDate AND lr.endDate >= :startDate))")
    List<LeaveRequest> findOverlappingApprovedRequests(@Param("requester") User requester, 
                                                       @Param("startDate") LocalDate startDate, 
                                                       @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COALESCE(SUM(lr.totalDays), 0) FROM LeaveRequest lr WHERE lr.requester = :requester AND " +
           "lr.status = 'APPROVED' AND YEAR(lr.startDate) = :year")
    Integer getTotalApprovedDaysForYear(@Param("requester") User requester, @Param("year") int year);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.status = 'PENDING' AND " +
           "lr.requester.manager = :manager ORDER BY lr.requestedAt ASC")
    List<LeaveRequest> findPendingRequestsForManager(@Param("manager") User manager);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.status = 'PENDING' AND " +
           "lr.requester.dealership.id = :dealershipId ORDER BY lr.requestedAt ASC")
    List<LeaveRequest> findPendingRequestsForDealership(@Param("dealershipId") Long dealershipId);
}
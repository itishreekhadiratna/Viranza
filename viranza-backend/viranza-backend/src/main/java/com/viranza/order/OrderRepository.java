package com.viranza.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Optional<Order> findByIdAndUserId(Long id, Long userId);

    Optional<Order> findByOrderNumber(String orderNumber);

    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);

    // ── Admin queries ──────────────────────────────────────────────────

    Page<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.paymentStatus = 'PAID'")
    BigDecimal sumTotalRevenue();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.paymentStatus = 'PAID' AND o.createdAt >= :since")
    BigDecimal sumRevenueSince(Instant since);

    @Query("""
           SELECT MONTH(o.createdAt) as month, SUM(o.totalAmount) as revenue, COUNT(o) as orders
           FROM Order o
           WHERE o.paymentStatus = 'PAID' AND YEAR(o.createdAt) = :year
           GROUP BY MONTH(o.createdAt)
           ORDER BY month
           """)
    List<Object[]> monthlyRevenue(int year);

    long countByStatus(OrderStatus status);
}

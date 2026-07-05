package com.viranza.coupon;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponUsageRepository extends JpaRepository<CouponUsage, Long> {
    int countByCouponIdAndUserId(Long couponId, Long userId);
}

package com.viranza.coupon;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "coupon_usages")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CouponUsage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "coupon_id", nullable = false) private Long couponId;
    @Column(name = "user_id", nullable = false) private Long userId;
    @Column(name = "order_id") private Long orderId;
    @Builder.Default
    @Column(name = "used_at", nullable = false) private Instant usedAt = Instant.now();
}

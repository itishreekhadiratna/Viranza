package com.viranza.coupon;

import com.viranza.exception.BadRequestException;
import com.viranza.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CouponService {

    private final CouponRepository couponRepository;
    private final CouponUsageRepository usageRepository;

    /**
     * Validates the coupon is applicable for this user and order — throws BadRequestException if not.
     */
    public Coupon validate(String code, BigDecimal subtotal, Long userId) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new BadRequestException("Coupon code '" + code + "' is invalid"));

        if (!coupon.isValid()) {
            throw new BadRequestException("This coupon has expired or is no longer active");
        }

        if (subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
            throw new BadRequestException(
                    "Minimum order value of ₹" + coupon.getMinOrderValue() + " required for this coupon"
            );
        }

        int userUsageCount = usageRepository.countByCouponIdAndUserId(coupon.getId(), userId);
        if (userUsageCount >= coupon.getPerUserLimit()) {
            throw new BadRequestException("You have already used this coupon");
        }

        return coupon;
    }

    /**
     * Compute the discount amount for a given coupon code and subtotal.
     * Does NOT validate — call validate() first.
     */
    public BigDecimal computeDiscount(String code, BigDecimal subtotal) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found: " + code));

        BigDecimal discount = switch (coupon.getDiscountType()) {
            case FLAT -> coupon.getDiscountValue();
            case PERCENT -> subtotal
                    .multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        };

        if (coupon.getMaxDiscountAmount() != null) {
            discount = discount.min(coupon.getMaxDiscountAmount());
        }

        return discount.min(subtotal); // can never exceed subtotal
    }

    @Transactional
    public void recordUsage(Long couponId, Long userId, Long orderId) {
        CouponUsage usage = CouponUsage.builder()
                .couponId(couponId)
                .userId(userId)
                .orderId(orderId)
                .build();
        usageRepository.save(usage);

        Coupon coupon = couponRepository.findById(couponId).orElseThrow();
        coupon.setUsageCount(coupon.getUsageCount() + 1);
        couponRepository.save(coupon);
    }
}

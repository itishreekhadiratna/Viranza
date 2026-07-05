package com.viranza.coupon;

import com.viranza.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CouponServiceTest {

    @Mock CouponRepository couponRepository;
    @Mock CouponUsageRepository usageRepository;

    @InjectMocks CouponService couponService;

    private Coupon flatCoupon;
    private Coupon percentCoupon;

    @BeforeEach
    void setUp() {
        flatCoupon = Coupon.builder()
                .id(1L)
                .code("FIRST200")
                .discountType(Coupon.DiscountType.FLAT)
                .discountValue(BigDecimal.valueOf(200))
                .minOrderValue(BigDecimal.valueOf(500))
                .perUserLimit(1)
                .validUntil(Instant.now().plus(30, ChronoUnit.DAYS))
                .active(true)
                .build();

        percentCoupon = Coupon.builder()
                .id(2L)
                .code("VIRANZA10")
                .discountType(Coupon.DiscountType.PERCENT)
                .discountValue(BigDecimal.TEN)
                .minOrderValue(BigDecimal.ZERO)
                .maxDiscountAmount(BigDecimal.valueOf(500))
                .perUserLimit(1)
                .validUntil(Instant.now().plus(30, ChronoUnit.DAYS))
                .active(true)
                .build();
    }

    @Test
    void validate_validCoupon_returnsIt() {
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));
        when(usageRepository.countByCouponIdAndUserId(1L, 42L)).thenReturn(0);

        Coupon result = couponService.validate("FIRST200", BigDecimal.valueOf(1000), 42L);

        assertThat(result.getCode()).isEqualTo("FIRST200");
    }

    @Test
    void validate_belowMinOrder_throwsBadRequest() {
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));

        assertThatThrownBy(() -> couponService.validate("FIRST200", BigDecimal.valueOf(499), 42L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Minimum order value");
    }

    @Test
    void validate_exceededPerUserLimit_throwsBadRequest() {
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));
        when(usageRepository.countByCouponIdAndUserId(1L, 42L)).thenReturn(1);

        assertThatThrownBy(() -> couponService.validate("FIRST200", BigDecimal.valueOf(1000), 42L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("already used");
    }

    @Test
    void validate_invalidCode_throwsBadRequest() {
        when(couponRepository.findByCodeIgnoreCase("BOGUS")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> couponService.validate("BOGUS", BigDecimal.valueOf(1000), 42L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("invalid");
    }

    @Test
    void validate_expiredCoupon_throwsBadRequest() {
        flatCoupon.setValidUntil(Instant.now().minus(1, ChronoUnit.DAYS));
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));

        assertThatThrownBy(() -> couponService.validate("FIRST200", BigDecimal.valueOf(1000), 42L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("expired");
    }

    @Test
    void computeDiscount_flatCoupon_returnsCorrectAmount() {
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));

        BigDecimal discount = couponService.computeDiscount("FIRST200", BigDecimal.valueOf(1500));

        assertThat(discount).isEqualByComparingTo(BigDecimal.valueOf(200));
    }

    @Test
    void computeDiscount_percentCoupon_returnsPercentage() {
        when(couponRepository.findByCodeIgnoreCase("VIRANZA10")).thenReturn(Optional.of(percentCoupon));

        BigDecimal discount = couponService.computeDiscount("VIRANZA10", BigDecimal.valueOf(2000));

        assertThat(discount).isEqualByComparingTo(BigDecimal.valueOf(200));
    }

    @Test
    void computeDiscount_percentCoupon_cappedAtMaxDiscount() {
        when(couponRepository.findByCodeIgnoreCase("VIRANZA10")).thenReturn(Optional.of(percentCoupon));

        // 10% of 10000 = 1000, but max is 500
        BigDecimal discount = couponService.computeDiscount("VIRANZA10", BigDecimal.valueOf(10000));

        assertThat(discount).isEqualByComparingTo(BigDecimal.valueOf(500));
    }

    @Test
    void computeDiscount_cannotExceedSubtotal() {
        when(couponRepository.findByCodeIgnoreCase("FIRST200")).thenReturn(Optional.of(flatCoupon));

        // Subtotal of 100 is less than ₹200 flat discount
        BigDecimal discount = couponService.computeDiscount("FIRST200", BigDecimal.valueOf(100));

        assertThat(discount).isEqualByComparingTo(BigDecimal.valueOf(100));
    }
}

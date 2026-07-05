package com.viranza.order;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class OrderDtos {

    public record PlaceOrderRequest(
            @NotNull Long addressId,
            @NotNull String paymentMethod,
            String notes
    ) {}

    public record OrderItemResponse(
            Long id,
            Long variantId,
            String productName,
            String size,
            String color,
            Integer quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal
    ) {
        public static OrderItemResponse from(OrderItem item) {
            return new OrderItemResponse(
                    item.getId(),
                    item.getVariant().getId(),
                    item.getProductName(),
                    item.getSize(),
                    item.getColor(),
                    item.getQuantity(),
                    item.getUnitPrice(),
                    item.getLineTotal()
            );
        }
    }

    public record OrderSummary(
            Long id,
            String orderNumber,
            String status,
            String paymentStatus,
            BigDecimal totalAmount,
            int itemCount,
            Instant createdAt
    ) {
        public static OrderSummary from(Order o) {
            return new OrderSummary(
                    o.getId(), o.getOrderNumber(), o.getStatus().name(),
                    o.getPaymentStatus().name(), o.getTotalAmount(),
                    o.getItems().size(), o.getCreatedAt()
            );
        }
    }

    public record OrderDetail(
            Long id,
            String orderNumber,
            String status,
            String paymentStatus,
            String paymentMethod,
            BigDecimal subtotal,
            BigDecimal discountAmount,
            BigDecimal shippingAmount,
            BigDecimal totalAmount,
            String couponCode,
            ShippingAddress shippingAddress,
            List<OrderItemResponse> items,
            String trackingId,
            Instant createdAt
    ) {
        public static OrderDetail from(Order o) {
            return new OrderDetail(
                    o.getId(), o.getOrderNumber(), o.getStatus().name(),
                    o.getPaymentStatus().name(),
                    o.getPaymentMethod() != null ? o.getPaymentMethod().name() : null,
                    o.getSubtotal(), o.getDiscountAmount(), o.getShippingAmount(), o.getTotalAmount(),
                    o.getCouponCode(),
                    new ShippingAddress(
                            o.getShippingName(), o.getShippingPhone(),
                            o.getShippingLine1(), o.getShippingLine2(),
                            o.getShippingCity(), o.getShippingState(), o.getShippingPincode()
                    ),
                    o.getItems().stream().map(OrderItemResponse::from).toList(),
                    o.getTrackingId(),
                    o.getCreatedAt()
            );
        }
    }

    public record ShippingAddress(
            String name, String phone,
            String line1, String line2,
            String city, String state, String pincode
    ) {}

    public record UpdateStatusRequest(
            @NotBlank String status,
            String trackingId
    ) {}
}

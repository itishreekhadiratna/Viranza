package com.viranza.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    public record AddItemRequest(
            @NotNull Long variantId,
            @NotNull @Min(1) Integer quantity
    ) {}

    public record UpdateItemRequest(
            @NotNull @Min(0) Integer qty
    ) {}

    public record ApplyCouponRequest(
            @NotBlank String code
    ) {}

    public record CartItemResponse(
            Long itemId,
            Long productId,
            String productName,
            String slug,
            Long variantId,
            String size,
            String color,
            BigDecimal price,
            Integer quantity,
            BigDecimal lineTotal,
            boolean inStock
    ) {
        public static CartItemResponse from(CartItem item) {
            var variant = item.getVariant();
            var product = variant.getProduct();
            return new CartItemResponse(
                    item.getId(),
                    product.getId(),
                    product.getName() + (product.getSubtitle() != null ? " — " + product.getSubtitle() : ""),
                    product.getSlug(),
                    variant.getId(),
                    variant.getSize(),
                    variant.getColor(),
                    item.getPriceAtAdd(),
                    item.getQuantity(),
                    item.lineTotal(),
                    variant.isInStock()
            );
        }
    }

    public record CartResponse(
            List<CartItemResponse> items,
            BigDecimal subtotal,
            BigDecimal discount,
            String couponCode,
            BigDecimal shipping,
            BigDecimal total,
            int itemCount
    ) {}
}

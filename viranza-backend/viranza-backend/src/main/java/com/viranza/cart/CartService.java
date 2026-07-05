package com.viranza.cart;

import com.viranza.coupon.CouponService;
import com.viranza.exception.BadRequestException;
import com.viranza.exception.InsufficientStockException;
import com.viranza.exception.ResourceNotFoundException;
import com.viranza.product.ProductVariant;
import com.viranza.product.ProductVariantRepository;
import com.viranza.user.User;
import com.viranza.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static com.viranza.cart.CartDtos.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserService userService;
    private final CouponService couponService;

    @Value("${app.free-shipping-threshold:999}")
    private BigDecimal freeShippingThreshold;

    @Value("${app.standard-shipping-fee:99}")
    private BigDecimal standardShippingFee;

    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return buildResponse(cart);
    }

    @Transactional
    public CartResponse addItem(Long userId, AddItemRequest req) {
        Cart cart = getOrCreateCart(userId);

        ProductVariant variant = variantRepository.findById(req.variantId())
                .orElseThrow(() -> ResourceNotFoundException.of("ProductVariant", req.variantId()));

        if (variant.getStockQty() < req.quantity()) {
            throw new InsufficientStockException(
                    "Only " + variant.getStockQty() + " units available for size " + variant.getSize()
            );
        }

        cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId())
                .ifPresentOrElse(
                        existing -> {
                            int newQty = existing.getQuantity() + req.quantity();
                            if (newQty > variant.getStockQty()) {
                                throw new InsufficientStockException("Cannot add more than available stock");
                            }
                            existing.setQuantity(newQty);
                            cartItemRepository.save(existing);
                        },
                        () -> {
                            CartItem item = CartItem.builder()
                                    .cart(cart)
                                    .variant(variant)
                                    .quantity(req.quantity())
                                    .priceAtAdd(variant.getProduct().getBasePrice())
                                    .build();
                            cart.getItems().add(item);
                            cartRepository.save(cart);
                        }
                );

        return buildResponse(cartRepository.findByUserId(userId).orElseThrow());
    }

    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, UpdateItemRequest req) {
        Cart cart = getOrCreateCart(userId);

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> ResourceNotFoundException.of("CartItem", itemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to this user");
        }

        if (req.qty() == 0) {
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            if (req.qty() > item.getVariant().getStockQty()) {
                throw new InsufficientStockException("Only " + item.getVariant().getStockQty() + " units available");
            }
            item.setQuantity(req.qty());
            cartItemRepository.save(item);
        }

        return buildResponse(cartRepository.findByUserId(userId).orElseThrow());
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        return updateItem(userId, itemId, new UpdateItemRequest(0));
    }

    @Transactional
    public CartResponse applyCoupon(Long userId, ApplyCouponRequest req) {
        Cart cart = getOrCreateCart(userId);
        BigDecimal subtotal = computeSubtotal(cart.getItems());
        // Validate coupon exists and is applicable — throws if invalid
        couponService.validate(req.code(), subtotal, userId);
        cart.setCouponCode(req.code().toUpperCase());
        cartRepository.save(cart);
        return buildResponse(cart);
    }

    @Transactional
    public CartResponse removeCoupon(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.setCouponCode(null);
        cartRepository.save(cart);
        return buildResponse(cart);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cart.setCouponCode(null);
        cartRepository.save(cart);
    }

    // ── Internal helpers ──────────────────────────────────────────────

    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userService.getById(userId);
            Cart newCart = Cart.builder().user(user).build();
            return cartRepository.save(newCart);
        });
    }

    private CartResponse buildResponse(Cart cart) {
        List<CartItemResponse> itemDtos = cart.getItems().stream()
                .map(CartItemResponse::from)
                .toList();

        BigDecimal subtotal = computeSubtotal(cart.getItems());
        BigDecimal discount = BigDecimal.ZERO;

        if (cart.getCouponCode() != null) {
            try {
                discount = couponService.computeDiscount(cart.getCouponCode(), subtotal);
            } catch (Exception ignored) {
                // Coupon may have expired since last apply — silently ignore in summary
            }
        }

        BigDecimal shipping = subtotal.compareTo(freeShippingThreshold) >= 0
                ? BigDecimal.ZERO
                : standardShippingFee;

        BigDecimal total = subtotal.subtract(discount).add(shipping).max(BigDecimal.ZERO);

        return new CartResponse(
                itemDtos,
                subtotal,
                discount,
                cart.getCouponCode(),
                shipping,
                total,
                cart.getItems().stream().mapToInt(CartItem::getQuantity).sum()
        );
    }

    private BigDecimal computeSubtotal(List<CartItem> items) {
        return items.stream()
                .map(CartItem::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}

package com.viranza.order;

import com.viranza.address.Address;
import com.viranza.address.AddressService;
import com.viranza.cart.CartService;
import com.viranza.coupon.CouponRepository;
import com.viranza.coupon.CouponService;
import com.viranza.exception.BadRequestException;
import com.viranza.exception.ResourceNotFoundException;
import com.viranza.product.ProductVariantRepository;
import com.viranza.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Year;
import java.util.List;
import java.util.UUID;

import static com.viranza.order.OrderDtos.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final UserService userService;
    private final AddressService addressService;
    private final CouponService couponService;
    private final CouponRepository couponRepository;
    private final ProductVariantRepository variantRepository;

    @Transactional
    public OrderDetail placeOrder(Long userId, PlaceOrderRequest req) {
        var cart = cartService.getOrCreateCart(userId);
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot place an order with an empty cart");
        }

        Address address = addressService.getByIdAndUser(req.addressId(), userId);
        var cartResponse = cartService.getCart(userId);

        var user = userService.getById(userId);
        String orderNumber = "VR" + System.currentTimeMillis() / 1000 + UUID.randomUUID().toString().substring(0, 4).toUpperCase();

        // Decrement stock
        for (var item : cart.getItems()) {
            var variant = item.getVariant();
            if (variant.getStockQty() < item.getQuantity()) {
                throw new BadRequestException("Insufficient stock for: " + variant.getProduct().getName() + " (" + variant.getSize() + ")");
            }
            variant.setStockQty(variant.getStockQty() - item.getQuantity());
            variantRepository.save(variant);
        }

        Order order = Order.builder()
                .user(user)
                .orderNumber(orderNumber)
                .status(OrderStatus.PENDING)
                .subtotal(cartResponse.subtotal())
                .discountAmount(cartResponse.discount())
                .shippingAmount(cartResponse.shipping())
                .totalAmount(cartResponse.total())
                .couponCode(cart.getCouponCode())
                .paymentMethod(PaymentMethod.valueOf(req.paymentMethod().toUpperCase()))
                .paymentStatus(PaymentMethod.COD.name().equals(req.paymentMethod().toUpperCase())
                        ? PaymentStatus.PENDING : PaymentStatus.PENDING)
                .shippingName(address.getFullName())
                .shippingPhone(address.getPhone())
                .shippingLine1(address.getLine1())
                .shippingLine2(address.getLine2())
                .shippingCity(address.getCity())
                .shippingState(address.getState())
                .shippingPincode(address.getPincode())
                .notes(req.notes())
                .build();

        // Build order items
        for (var cartItem : cart.getItems()) {
            var variant = cartItem.getVariant();
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .variant(variant)
                    .productName(variant.getProduct().getName() +
                            (variant.getProduct().getSubtitle() != null ? " — " + variant.getProduct().getSubtitle() : ""))
                    .quantity(cartItem.getQuantity())
                    .unitPrice(cartItem.getPriceAtAdd())
                    .lineTotal(cartItem.lineTotal())
                    .size(variant.getSize())
                    .color(variant.getColor())
                    .build();
            order.getItems().add(orderItem);
        }

        var savedOrder = orderRepository.save(order);

        // Record coupon usage
        if (cart.getCouponCode() != null) {
            couponRepository.findByCodeIgnoreCase(cart.getCouponCode()).ifPresent(coupon ->
                    couponService.recordUsage(coupon.getId(), userId, savedOrder.getId())
            );
        }

        cartService.clearCart(userId);
        return OrderDetail.from(savedOrder);
    }

    public Page<OrderSummary> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(OrderSummary::from);
    }

    public OrderDetail getOrderDetail(Long orderId, Long userId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Order", orderId));
        return OrderDetail.from(order);
    }

    @Transactional
    public OrderDetail cancel(Long orderId, Long userId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Order", orderId));

        if (!List.of(OrderStatus.PENDING, OrderStatus.CONFIRMED).contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be cancelled after it has been processed for shipping");
        }

        // Restore stock
        order.getItems().forEach(item -> {
            var variant = item.getVariant();
            variant.setStockQty(variant.getStockQty() + item.getQuantity());
            variantRepository.save(variant);
        });

        order.setStatus(OrderStatus.CANCELLED);
        return OrderDetail.from(orderRepository.save(order));
    }

    @Transactional
    public OrderDetail requestReturn(Long orderId, Long userId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Order", orderId));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new BadRequestException("Only delivered orders can be returned");
        }

        order.setStatus(OrderStatus.RETURN_REQUESTED);
        return OrderDetail.from(orderRepository.save(order));
    }

    // ── Admin operations ──────────────────────────────────────────────

    @Transactional
    public OrderDetail updateStatus(Long orderId, UpdateStatusRequest req) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ResourceNotFoundException.of("Order", orderId));

        order.setStatus(OrderStatus.valueOf(req.status().toUpperCase()));
        if (req.trackingId() != null) order.setTrackingId(req.trackingId());
        if (order.getStatus() == OrderStatus.DELIVERED) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }

        return OrderDetail.from(orderRepository.save(order));
    }

    public Page<OrderSummary> getAllOrders(OrderStatus status, Pageable pageable) {
        if (status != null) {
            return orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable).map(OrderSummary::from);
        }
        return orderRepository.findAll(pageable).map(OrderSummary::from);
    }

    /** Admin overload — no user check */
    public OrderDetail getOrderDetail(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ResourceNotFoundException.of("Order", orderId));
        return OrderDetail.from(order);
    }

}
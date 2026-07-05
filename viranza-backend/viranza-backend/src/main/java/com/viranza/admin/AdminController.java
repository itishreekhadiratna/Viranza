package com.viranza.admin;

import com.viranza.common.ApiResponse;
import com.viranza.common.PagedResponse;
import com.viranza.order.OrderDtos;
import com.viranza.order.OrderService;
import com.viranza.order.OrderStatus;
import com.viranza.order.OrderRepository;
import com.viranza.product.ProductRepository;
import com.viranza.product.ProductStatus;
import com.viranza.user.UserRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Tag(name = "Admin", description = "Admin-only dashboard and management endpoints")
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderService orderService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboardStats() {
        BigDecimal totalRevenue  = orderRepository.sumTotalRevenue();
        long totalOrders         = orderRepository.count();
        long totalCustomers      = userRepository.count();
        long totalProducts       = productRepository.count();
        long pendingOrders       = orderRepository.countByStatus(OrderStatus.PENDING);
        long shippedOrders       = orderRepository.countByStatus(OrderStatus.SHIPPED);
        long deliveredOrders     = orderRepository.countByStatus(OrderStatus.DELIVERED);
        long cancelledOrders     = orderRepository.countByStatus(OrderStatus.CANCELLED);

        Instant startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant startOfToday = LocalDate.now().atStartOfDay().toInstant(ZoneOffset.UTC);

        BigDecimal monthlyRevenue = orderRepository.sumRevenueSince(startOfMonth);
        BigDecimal dailyRevenue   = orderRepository.sumRevenueSince(startOfToday);

        List<Object[]> monthly = orderRepository.monthlyRevenue(LocalDate.now().getYear());
        List<Map<String, Object>> monthlyChart = monthly.stream().map(row -> Map.<String, Object>of(
                "month",   row[0],
                "revenue", row[1],
                "orders",  row[2]
        )).toList();

        Map<String, Object> stats = Map.ofEntries(
                Map.entry("totalRevenue",    totalRevenue),
                Map.entry("totalOrders",     totalOrders),
                Map.entry("totalCustomers",  totalCustomers),
                Map.entry("totalProducts",   totalProducts),
                Map.entry("pendingOrders",   pendingOrders),
                Map.entry("shippedOrders",   shippedOrders),
                Map.entry("deliveredOrders", deliveredOrders),
                Map.entry("cancelledOrders", cancelledOrders),
                Map.entry("monthlyRevenue",  monthlyRevenue),
                Map.entry("dailyRevenue",    dailyRevenue),
                Map.entry("monthlyChart",    monthlyChart)
        );

        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PagedResponse<OrderDtos.OrderSummary>>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        OrderStatus statusEnum = status != null ? OrderStatus.valueOf(status.toUpperCase()) : null;
        return ResponseEntity.ok(ApiResponse.ok(
                PagedResponse.from(orderService.getAllOrders(statusEnum, PageRequest.of(page, size)))
        ));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDetail>> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderDetail(id)));
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDetail>> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.UpdateStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.updateStatus(id, req)));
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<PagedResponse<com.viranza.user.UserResponse>>> listCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = userRepository.findAll(PageRequest.of(page, size))
                .map(com.viranza.user.UserResponse::from);
        return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(result)));
    }

    @GetMapping("/products/stats")
    public ResponseEntity<ApiResponse<Map<String, Long>>> productStats() {
        Map<String, Long> stats = Map.of(
                "total",       productRepository.count(),
                "active",      productRepository.countByStatus(ProductStatus.ACTIVE),
                "draft",       productRepository.countByStatus(ProductStatus.DRAFT),
                "outOfStock",  productRepository.countByStatus(ProductStatus.OUT_OF_STOCK)
        );
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }
}

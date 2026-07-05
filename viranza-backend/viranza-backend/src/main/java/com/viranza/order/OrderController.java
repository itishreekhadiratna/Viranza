package com.viranza.order;

import com.viranza.common.ApiResponse;
import com.viranza.common.PagedResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import static com.viranza.order.OrderDtos.*;

@Tag(name = "Orders", description = "Place, track, cancel and manage orders")
@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @Operation(summary = "Place a new order from the current cart")
    @PostMapping
    public ResponseEntity<ApiResponse<OrderDetail>> place(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody PlaceOrderRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Order placed successfully", orderService.placeOrder(user.id(), req)));
    }

    @Operation(summary = "List all orders for the current user")
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<OrderSummary>>> list(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                PagedResponse.from(orderService.getUserOrders(user.id(), PageRequest.of(page, size)))
        ));
    }

    @Operation(summary = "Get detailed view of a specific order")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderDetail>> get(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderDetail(id, user.id())));
    }

    @Operation(summary = "Cancel a pending or confirmed order")
    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderDetail>> cancel(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.cancel(id, user.id())));
    }

    @Operation(summary = "Request a return for a delivered order")
    @PostMapping("/{id}/return")
    public ResponseEntity<ApiResponse<OrderDetail>> returnOrder(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.requestReturn(id, user.id())));
    }
}

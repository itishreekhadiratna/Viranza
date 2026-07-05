package com.viranza.cart;

import com.viranza.common.ApiResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import static com.viranza.cart.CartDtos.*;

@Tag(name = "Cart", description = "Shopping bag management")
@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @Operation(summary = "Get current user's cart")
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(user.id())));
    }

    @Operation(summary = "Add a product variant to the cart")
    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody AddItemRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.addItem(user.id(), req)));
    }

    @Operation(summary = "Update item quantity (set to 0 to remove)")
    @PatchMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateItemRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.updateItem(user.id(), itemId, req)));
    }

    @Operation(summary = "Remove an item from the cart")
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long itemId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.removeItem(user.id(), itemId)));
    }

    @Operation(summary = "Apply a coupon code")
    @PostMapping("/coupon")
    public ResponseEntity<ApiResponse<CartResponse>> applyCoupon(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ApplyCouponRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.applyCoupon(user.id(), req)));
    }

    @Operation(summary = "Remove the applied coupon")
    @DeleteMapping("/coupon")
    public ResponseEntity<ApiResponse<CartResponse>> removeCoupon(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.removeCoupon(user.id())));
    }
}

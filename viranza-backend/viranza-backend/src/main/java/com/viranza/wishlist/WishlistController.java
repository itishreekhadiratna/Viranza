package com.viranza.wishlist;

import com.viranza.common.ApiResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import com.viranza.product.ProductDtos.ProductSummary;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@Tag(name = "Wishlist", description = "Save and manage favourite products")
@RestController
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @Operation(summary = "Get all wishlisted products for current user")
    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductSummary>>> getWishlist(
            @AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.getWishlist(user.id())));
    }

    @Operation(summary = "Toggle a product in/out of wishlist")
    @PostMapping("/{productId}/toggle")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggle(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.toggle(user.id(), productId)));
    }

    @Operation(summary = "Remove a specific product from wishlist")
    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> remove(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long productId) {
        wishlistService.remove(user.id(), productId);
        return ResponseEntity.ok(ApiResponse.message("Removed from wishlist"));
    }

    @Operation(summary = "Check if a product is in the wishlist")
    @GetMapping("/{productId}/check")
    public ResponseEntity<ApiResponse<Boolean>> check(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.isWishlisted(user.id(), productId)));
    }
}

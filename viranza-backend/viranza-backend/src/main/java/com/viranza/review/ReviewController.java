package com.viranza.review;

import com.viranza.common.ApiResponse;
import com.viranza.common.PagedResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Reviews")
@RestController
@RequestMapping
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewService service;

    @GetMapping("/products/{productId}/reviews")
    public ResponseEntity<ApiResponse<PagedResponse<ReviewDtos.ReviewResponse>>> get(
            @PathVariable Long productId,
            @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
            PagedResponse.from(service.getForProduct(productId, PageRequest.of(page, size)))));
    }

    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<ReviewDtos.ReviewResponse>> create(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ReviewDtos.CreateReviewRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(service.create(user.id(), req)));
    }
}

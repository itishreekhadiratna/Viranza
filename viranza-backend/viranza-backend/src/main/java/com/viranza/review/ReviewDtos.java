package com.viranza.review;

import jakarta.validation.constraints.*;
import java.time.Instant;

public class ReviewDtos {
    public record CreateReviewRequest(
        @NotNull Long productId,
        @NotNull @Min(1) @Max(5) Integer rating,
        @Size(max = 1000) String comment,
        String imageUrl
    ) {}

    public record ReviewResponse(
        Long id, String userName, String userInitials,
        Integer rating, String comment, String imageUrl,
        boolean verifiedPurchase, Instant createdAt
    ) {
        public static ReviewResponse from(Review r) {
            String name = r.getUser().getFullName() != null ? r.getUser().getFullName() : r.getUser().getEmail();
            String initials = name.length() >= 2
                ? (name.substring(0, 1) + name.charAt(name.lastIndexOf(' ') > 0 ? name.lastIndexOf(' ') + 1 : 1)).toUpperCase()
                : name.substring(0, 1).toUpperCase();
            return new ReviewResponse(r.getId(), name, initials, r.getRating(), r.getComment(),
                r.getImageUrl(), r.isVerifiedPurchase(), r.getCreatedAt());
        }
    }
}

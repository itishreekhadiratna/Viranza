package com.viranza.review;

import com.viranza.exception.DuplicateResourceException;
import com.viranza.exception.ResourceNotFoundException;
import com.viranza.product.Product;
import com.viranza.product.ProductRepository;
import com.viranza.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;

@Service @RequiredArgsConstructor @Transactional(readOnly = true)
public class ReviewService {
    private final ReviewRepository reviewRepo;
    private final ProductRepository productRepo;
    private final UserService userService;

    public Page<ReviewDtos.ReviewResponse> getForProduct(Long productId, Pageable pageable) {
        return reviewRepo.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId, pageable)
                .map(ReviewDtos.ReviewResponse::from);
    }

    @Transactional
    public ReviewDtos.ReviewResponse create(Long userId, ReviewDtos.CreateReviewRequest req) {
        if (reviewRepo.findByUserIdAndProductId(userId, req.productId()).isPresent()) {
            throw new DuplicateResourceException("You have already reviewed this product");
        }
        Product product = productRepo.findById(req.productId())
                .orElseThrow(() -> ResourceNotFoundException.of("Product", req.productId()));

        Review review = Review.builder()
                .user(userService.getById(userId))
                .product(product)
                .rating(req.rating())
                .comment(req.comment())
                .imageUrl(req.imageUrl())
                .build();
        review = reviewRepo.save(review);

        Double avg = reviewRepo.avgRatingByProduct(product.getId());
        Integer count = reviewRepo.countByProduct(product.getId());
        product.setAvgRating(avg != null ? BigDecimal.valueOf(avg) : BigDecimal.ZERO);
        product.setReviewCount(count != null ? count : 0);
        productRepo.save(product);

        return ReviewDtos.ReviewResponse.from(review);
    }
}

package com.viranza.wishlist;

import com.viranza.exception.ResourceNotFoundException;
import com.viranza.product.Product;
import com.viranza.product.ProductDtos.ProductSummary;
import com.viranza.product.ProductRepository;
import com.viranza.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    public List<ProductSummary> getWishlist(Long userId) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(w -> ProductSummary.from(w.getProduct()))
                .toList();
    }

    @Transactional
    public Map<String, Object> toggle(Long userId, Long productId) {
        if (wishlistRepository.existsByUserIdAndProductId(userId, productId)) {
            wishlistRepository.deleteByUserIdAndProductId(userId, productId);
            return Map.of("action", "removed", "productId", productId);
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ResourceNotFoundException.of("Product", productId));
        Wishlist wishlist = Wishlist.builder()
                .user(userService.getById(userId))
                .product(product)
                .build();
        wishlistRepository.save(wishlist);
        return Map.of("action", "added", "productId", productId);
    }

    @Transactional
    public void remove(Long userId, Long productId) {
        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
    }

    public boolean isWishlisted(Long userId, Long productId) {
        return wishlistRepository.existsByUserIdAndProductId(userId, productId);
    }
}

package com.viranza.review;

import com.viranza.common.Auditable;
import com.viranza.product.Product;
import com.viranza.user.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "reviews", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "product_id"})
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Review extends Auditable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false) private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false) private Product product;

    @Column(nullable = false) private Integer rating;

    @Column(columnDefinition = "TEXT") private String comment;

    @Column(name = "image_url", length = 500) private String imageUrl;

    @Column(name = "verified_purchase")
    @Builder.Default private boolean verifiedPurchase = false;

    @Column(name = "is_approved")
    @Builder.Default private boolean approved = true;
}

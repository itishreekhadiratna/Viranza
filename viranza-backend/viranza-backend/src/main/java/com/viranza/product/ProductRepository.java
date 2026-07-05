package com.viranza.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findBySlugAndStatus(String slug, ProductStatus status);

    boolean existsBySlug(String slug);

    List<Product> findTop8ByStatusAndBestSellerTrueOrderByUnitsSoldDesc(ProductStatus status);

    List<Product> findTop8ByStatusAndNewArrivalTrueOrderByCreatedAtDesc(ProductStatus status);

    @Query("""
            SELECT p FROM Product p
            WHERE p.status = :status
              AND p.gender = :gender
              AND p.id <> :excludeId
            ORDER BY p.unitsSold DESC
            """)
    List<Product> findSimilar(ProductStatus status, Gender gender, Long excludeId);

    long countByStatus(ProductStatus status);
}

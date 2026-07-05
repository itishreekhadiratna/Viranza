package com.viranza.product;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

/**
 * Builds a dynamic JPA Specification for product listing/filter queries.
 * Each filter is applied only if its value is non-null, allowing the
 * /products endpoint to support any combination of query parameters.
 */
public class ProductSpecification {

    public static Specification<Product> withFilters(
            String gender,
            String categorySlug,
            String size,
            String color,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String search,
            ProductStatus status
    ) {
        return (root, query, cb) -> {
            query.distinct(true);
            var predicates = cb.conjunction();

            predicates = cb.and(predicates, cb.equal(root.get("status"), status));

            if (gender != null && !gender.isBlank()) {
                predicates = cb.and(predicates, cb.equal(root.get("gender"), Gender.valueOf(gender.toUpperCase())));
            }

            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates = cb.and(predicates, cb.equal(root.get("category").get("slug"), categorySlug));
            }

            if (minPrice != null) {
                predicates = cb.and(predicates, cb.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }

            if (maxPrice != null) {
                predicates = cb.and(predicates, cb.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }

            if (search != null && !search.isBlank()) {
                String like = "%" + search.toLowerCase() + "%";
                predicates = cb.and(predicates, cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("subtitle")), like)
                ));
            }

            if ((size != null && !size.isBlank()) || (color != null && !color.isBlank())) {
                Join<Product, ProductVariant> variants = root.join("variants", JoinType.INNER);
                if (size != null && !size.isBlank()) {
                    predicates = cb.and(predicates, cb.equal(variants.get("size"), size));
                }
                if (color != null && !color.isBlank()) {
                    predicates = cb.and(predicates, cb.equal(cb.lower(variants.get("color")), color.toLowerCase()));
                }
            }

            return predicates;
        };
    }
}

package com.viranza.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class ProductDtos {

    public record VariantDto(
            Long id,
            String size,
            String color,
            String colorHex,
            Integer stockQty,
            String sku
    ) {
        public static VariantDto from(ProductVariant v) {
            return new VariantDto(v.getId(), v.getSize(), v.getColor(), v.getColorHex(), v.getStockQty(), v.getSku());
        }
    }

    public record ImageDto(Long id, String url, String altText, boolean primary) {
        public static ImageDto from(ProductImage img) {
            return new ImageDto(img.getId(), img.getUrl(), img.getAltText(), img.isPrimary());
        }
    }

    /** A distinct colour available for a product, with its display name and swatch hex. */
    public record ColorOption(String name, String hex) {}

    /** The primary image URL for a product, or the first image, or null when none exist. */
    private static String primaryImageUrl(Product p) {
        return p.getImages().stream()
                .filter(ProductImage::isPrimary)
                .map(ProductImage::getUrl)
                .findFirst()
                .or(() -> p.getImages().stream().map(ProductImage::getUrl).findFirst())
                .orElse(null);
    }

    /** Distinct colours (name + hex) in variant order, first hex per colour name wins. */
    private static List<ColorOption> colorOptions(Product p) {
        Map<String, String> byName = p.getVariants().stream()
                .filter(v -> v.getColor() != null)
                .collect(Collectors.toMap(
                        ProductVariant::getColor,
                        v -> v.getColorHex() != null ? v.getColorHex() : "",
                        (a, b) -> a,
                        LinkedHashMap::new));
        return byName.entrySet().stream()
                .map(e -> new ColorOption(e.getKey(), e.getValue()))
                .toList();
    }

    /** Map of size -> total stock across colours, preserving variant order. */
    private static Map<String, Integer> sizeStock(Product p) {
        return p.getVariants().stream()
                .collect(Collectors.groupingBy(
                        ProductVariant::getSize,
                        LinkedHashMap::new,
                        Collectors.summingInt(v -> v.getStockQty() != null ? v.getStockQty() : 0)));
    }

    public record ProductSummary(
            Long id,
            String name,
            String subtitle,
            String slug,
            String category,
            String gender,
            BigDecimal price,
            BigDecimal originalPrice,
            Integer discountPercent,
            BigDecimal avgRating,
            Integer reviewCount,
            List<String> colors,
            List<ColorOption> colorOptions,
            List<String> sizes,
            Map<String, Integer> sizeStock,
            String image,
            String skuPrefix,
            String status,
            Integer unitsSold,
            boolean inStock,
            boolean isNew,
            boolean isBestSeller
    ) {
        public static ProductSummary from(Product p) {
            return new ProductSummary(
                    p.getId(), p.getName(), p.getSubtitle(), p.getSlug(),
                    p.getCategory() != null ? p.getCategory().getName() : null,
                    p.getGender().name(),
                    p.getBasePrice(), p.getOriginalPrice(), p.getDiscountPercent(),
                    p.getAvgRating(), p.getReviewCount(),
                    p.getVariants().stream().map(ProductVariant::getColor).distinct().toList(),
                    ProductDtos.colorOptions(p),
                    p.getVariants().stream().map(ProductVariant::getSize).distinct().toList(),
                    ProductDtos.sizeStock(p),
                    ProductDtos.primaryImageUrl(p),
                    p.getSkuPrefix(),
                    p.getStatus() != null ? p.getStatus().name() : null,
                    p.getUnitsSold(),
                    p.totalStock() > 0,
                    p.isNewArrival(), p.isBestSeller()
            );
        }
    }

    public record ProductDetail(
            Long id,
            String name,
            String subtitle,
            String slug,
            String description,
            String brand,
            String category,
            String gender,
            BigDecimal price,
            BigDecimal originalPrice,
            Integer discountPercent,
            BigDecimal avgRating,
            Integer reviewCount,
            String image,
            boolean isNew,
            boolean isBestSeller,
            List<VariantDto> variants,
            List<ImageDto> images
    ) {
        public static ProductDetail from(Product p) {
            return new ProductDetail(
                    p.getId(), p.getName(), p.getSubtitle(), p.getSlug(), p.getDescription(), p.getBrand(),
                    p.getCategory() != null ? p.getCategory().getName() : null,
                    p.getGender().name(),
                    p.getBasePrice(), p.getOriginalPrice(), p.getDiscountPercent(),
                    p.getAvgRating(), p.getReviewCount(),
                    ProductDtos.primaryImageUrl(p),
                    p.isNewArrival(), p.isBestSeller(),
                    p.getVariants().stream().map(VariantDto::from).toList(),
                    p.getImages().stream().map(ImageDto::from).toList()
            );
        }
    }

    public record CreateProductRequest(
            @NotBlank String name,
            String subtitle,
            String description,
            Long categoryId,
            @NotNull String gender,
            @NotNull @DecimalMin("0.0") BigDecimal basePrice,
            BigDecimal originalPrice,
            String skuPrefix
    ) {}

    public record UpdateProductRequest(
            String name,
            String subtitle,
            String description,
            Long categoryId,
            String gender,
            BigDecimal basePrice,
            BigDecimal originalPrice,
            String status
    ) {}

    public record AddVariantRequest(
            @NotBlank String size,
            String color,
            String colorHex,
            @NotNull Integer stockQty,
            @NotBlank String sku
    ) {}
}

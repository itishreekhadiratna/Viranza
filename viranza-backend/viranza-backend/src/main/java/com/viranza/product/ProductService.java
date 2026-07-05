package com.viranza.product;

import com.viranza.exception.DuplicateResourceException;
import com.viranza.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;
import java.util.regex.Pattern;

import static com.viranza.product.ProductDtos.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9\\s-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s-]+");

    public Page<ProductSummary> search(
            String gender, String category, String size, String color,
            BigDecimal minPrice, BigDecimal maxPrice, String q, String sort, Pageable pageable
    ) {
        var spec = ProductSpecification.withFilters(
                gender, category, size, color, minPrice, maxPrice, q, ProductStatus.ACTIVE
        );
        Page<Product> page = productRepository.findAll(spec, applySort(pageable, sort));
        return page.map(ProductSummary::from);
    }

    private Pageable applySort(Pageable pageable, String sort) {
        if (sort == null) return pageable;
        var sortOrder = switch (sort) {
            case "price_asc"  -> org.springframework.data.domain.Sort.by("basePrice").ascending();
            case "price_desc" -> org.springframework.data.domain.Sort.by("basePrice").descending();
            case "rating"     -> org.springframework.data.domain.Sort.by("avgRating").descending();
            case "bestseller" -> org.springframework.data.domain.Sort.by("unitsSold").descending();
            default           -> org.springframework.data.domain.Sort.by("createdAt").descending();
        };
        return org.springframework.data.domain.PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sortOrder);
    }

    @Cacheable(value = "products", key = "#slug")
    public ProductDetail getBySlug(String slug) {
        Product product = productRepository.findBySlugAndStatus(slug, ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + slug));
        return ProductDetail.from(product);
    }

    @Cacheable("trending")
    public List<ProductSummary> getTrending() {
        return productRepository.findTop8ByStatusAndBestSellerTrueOrderByUnitsSoldDesc(ProductStatus.ACTIVE)
                .stream().map(ProductSummary::from).toList();
    }

    @Cacheable("trending")
    public List<ProductSummary> getNewArrivals() {
        return productRepository.findTop8ByStatusAndNewArrivalTrueOrderByCreatedAtDesc(ProductStatus.ACTIVE)
                .stream().map(ProductSummary::from).toList();
    }

    public List<ProductSummary> getSimilar(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ResourceNotFoundException.of("Product", productId));
        return productRepository.findSimilar(ProductStatus.ACTIVE, product.getGender(), productId)
                .stream().limit(4).map(ProductSummary::from).toList();
    }

    @Cacheable("categories")
    public List<Category> getCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc();
    }

    // ── Admin operations ──────────────────────────────────────────────

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public Product create(CreateProductRequest req) {
        String slug = slugify(req.name() + "-" + (req.subtitle() != null ? req.subtitle() : ""));
        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }

        Category category = req.categoryId() != null
                ? categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> ResourceNotFoundException.of("Category", req.categoryId()))
                : null;

        Product product = Product.builder()
                .name(req.name())
                .subtitle(req.subtitle())
                .slug(slug)
                .description(req.description())
                .category(category)
                .gender(Gender.valueOf(req.gender().toUpperCase()))
                .basePrice(req.basePrice())
                .originalPrice(req.originalPrice())
                .discountPercent(computeDiscount(req.basePrice(), req.originalPrice()))
                .skuPrefix(req.skuPrefix())
                .status(ProductStatus.ACTIVE)
                .build();

        return productRepository.save(product);
    }

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public ProductDetail update(Long id, UpdateProductRequest req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Product", id));

        if (req.name() != null) product.setName(req.name());
        if (req.subtitle() != null) product.setSubtitle(req.subtitle());
        if (req.description() != null) product.setDescription(req.description());
        if (req.gender() != null) product.setGender(Gender.valueOf(req.gender().toUpperCase()));
        if (req.basePrice() != null) product.setBasePrice(req.basePrice());
        if (req.originalPrice() != null) product.setOriginalPrice(req.originalPrice());
        if (req.status() != null) product.setStatus(ProductStatus.valueOf(req.status().toUpperCase()));
        if (req.categoryId() != null) {
            product.setCategory(categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> ResourceNotFoundException.of("Category", req.categoryId())));
        }
        product.setDiscountPercent(computeDiscount(product.getBasePrice(), product.getOriginalPrice()));

        return ProductDetail.from(productRepository.save(product));
    }

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw ResourceNotFoundException.of("Product", id);
        }
        productRepository.deleteById(id);
    }

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public VariantDto addVariant(Long productId, AddVariantRequest req) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ResourceNotFoundException.of("Product", productId));

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .size(req.size())
                .color(req.color())
                .colorHex(req.colorHex())
                .stockQty(req.stockQty())
                .sku(req.sku())
                .build();

        product.getVariants().add(variant);
        productRepository.save(product);
        return VariantDto.from(variant);
    }

    private Integer computeDiscount(BigDecimal price, BigDecimal originalPrice) {
        if (originalPrice == null || originalPrice.compareTo(BigDecimal.ZERO) == 0) return 0;
        return originalPrice.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(originalPrice, 0, java.math.RoundingMode.HALF_UP)
                .intValue();
    }

    private String slugify(String input) {
        String normalized = Normalizer.normalize(input.toLowerCase(), Normalizer.Form.NFD);
        String noAccents = NON_ALPHANUMERIC.matcher(normalized).replaceAll("");
        return WHITESPACE.matcher(noAccents.trim()).replaceAll("-");
    }
}

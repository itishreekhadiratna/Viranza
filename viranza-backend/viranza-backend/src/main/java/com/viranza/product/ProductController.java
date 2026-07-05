package com.viranza.product;

import com.viranza.common.ApiResponse;
import com.viranza.common.PagedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

import static com.viranza.product.ProductDtos.*;

@Tag(name = "Products", description = "Browse, search, and manage the VIRANZA catalogue")
@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "List/search/filter products")
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<ProductSummary>>> search(
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String q,
            @RequestParam(required = false, defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size_,
            @RequestParam(required = false) Integer pageSize
    ) {
        int resolvedSize = pageSize != null ? pageSize : size_;
        var result = productService.search(
                gender, category, size, color, minPrice, maxPrice, q, sort,
                PageRequest.of(page, resolvedSize)
        );
        return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(result)));
    }

    @Operation(summary = "Get full product detail by slug")
    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<ProductDetail>> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getBySlug(slug)));
    }

    @Operation(summary = "Top 8 best-selling products")
    @GetMapping("/trending")
    public ResponseEntity<ApiResponse<List<ProductSummary>>> trending() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getTrending()));
    }

    @Operation(summary = "Latest arrivals")
    @GetMapping("/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductSummary>>> newArrivals() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getNewArrivals()));
    }

    @Operation(summary = "Products similar to the given product")
    @GetMapping("/{id}/similar")
    public ResponseEntity<ApiResponse<List<ProductSummary>>> similar(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getSimilar(id)));
    }

    // ── Admin-only mutations (secured via SecurityConfig path rules) ──

    @Operation(summary = "[Admin] Create a new product")
    @PostMapping
    public ResponseEntity<ApiResponse<Product>> create(@Valid @RequestBody CreateProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product created", productService.create(req)));
    }

    @Operation(summary = "[Admin] Update an existing product")
    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDetail>> update(@PathVariable Long id, @RequestBody UpdateProductRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated", productService.update(id, req)));
    }

    @Operation(summary = "[Admin] Delete a product")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.ok(ApiResponse.message("Product deleted"));
    }

    @Operation(summary = "[Admin] Add a size/color variant to a product")
    @PostMapping("/{id}/variants")
    public ResponseEntity<ApiResponse<VariantDto>> addVariant(@PathVariable Long id, @Valid @RequestBody AddVariantRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Variant added", productService.addVariant(id, req)));
    }
}

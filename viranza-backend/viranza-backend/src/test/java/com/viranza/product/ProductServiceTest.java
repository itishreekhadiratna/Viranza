package com.viranza.product;

import com.viranza.exception.DuplicateResourceException;
import com.viranza.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock ProductRepository productRepository;
    @Mock CategoryRepository categoryRepository;

    @InjectMocks ProductService productService;

    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        Category cat = Category.builder().id(1L).name("Hoodies").slug("unisex-hoodies").build();
        sampleProduct = Product.builder()
                .id(1L)
                .name("Oversized Hoodie")
                .subtitle("Black")
                .slug("oversized-hoodie-black")
                .basePrice(BigDecimal.valueOf(2499))
                .gender(Gender.UNISEX)
                .status(ProductStatus.ACTIVE)
                .category(cat)
                .build();
    }

    @Test
    void getBySlug_existingSlug_returnsDetail() {
        when(productRepository.findBySlugAndStatus("oversized-hoodie-black", ProductStatus.ACTIVE))
                .thenReturn(Optional.of(sampleProduct));

        var detail = productService.getBySlug("oversized-hoodie-black");

        assertThat(detail.name()).isEqualTo("Oversized Hoodie");
        assertThat(detail.slug()).isEqualTo("oversized-hoodie-black");
    }

    @Test
    void getBySlug_notFound_throwsResourceNotFoundException() {
        when(productRepository.findBySlugAndStatus(anyString(), any()))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getBySlug("nonexistent"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @SuppressWarnings("unchecked")
    void search_returnsPagedResults() {
        Page<Product> mockPage = new PageImpl<>(List.of(sampleProduct));
        when(productRepository.findAll(any(Specification.class), any(PageRequest.class)))
                .thenReturn(mockPage);

        var result = productService.search(
                "UNISEX", null, null, null, null, null, null, "newest", PageRequest.of(0, 12)
        );

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).name()).isEqualTo("Oversized Hoodie");
    }

    @Test
    void create_generatesSlugFromName() {
        when(productRepository.existsBySlug(anyString())).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(99L);
            return p;
        });

        var req = new ProductDtos.CreateProductRequest(
                "Classic White Tee", "Premium Cotton", "Great tee", null, "UNISEX",
                BigDecimal.valueOf(899), null, "VR-TEE"
        );

        Product created = productService.create(req);

        assertThat(created.getSlug()).isNotNull();
        assertThat(created.getSlug()).contains("classic");
        assertThat(created.getStatus()).isEqualTo(ProductStatus.ACTIVE);
    }

    @Test
    void delete_nonExistentProduct_throwsNotFound() {
        when(productRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> productService.delete(999L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void getTrending_returnsMappedSummaries() {
        when(productRepository.findTop8ByStatusAndBestSellerTrueOrderByUnitsSoldDesc(ProductStatus.ACTIVE))
                .thenReturn(List.of(sampleProduct));

        var result = productService.getTrending();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).gender()).isEqualTo("UNISEX");
    }

    @Test
    void computeDiscount_calculatesCorrectPercent() {
        when(productRepository.existsBySlug(anyString())).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var req = new ProductDtos.CreateProductRequest(
                "Discounted Item", null, null, null, "MEN",
                BigDecimal.valueOf(800), BigDecimal.valueOf(1000), null
        );

        Product created = productService.create(req);
        assertThat(created.getDiscountPercent()).isEqualTo(20);
    }
}

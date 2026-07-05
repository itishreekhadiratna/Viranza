package com.viranza.product;

import com.viranza.exception.BadRequestException;
import com.viranza.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import static com.viranza.product.ProductDtos.ImageDto;

/**
 * Stores product images on disk under {@code app.upload-dir/products} and exposes them
 * through the {@code app.upload-url-prefix} path. Used by the admin panel to upload
 * images for products created/edited via the CRUD endpoints.
 */
@Service
@RequiredArgsConstructor
public class ProductImageService {

    private final ProductRepository productRepository;
    private final ProductImageRepository imageRepository;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Value("${app.upload-url-prefix:/api/uploads}")
    private String urlPrefix;

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public ImageDto store(Long productId, MultipartFile file, boolean primary, String altText) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ResourceNotFoundException.of("Product", productId));

        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "image";
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String filename = "product-" + productId + "-" + UUID.randomUUID().toString().substring(0, 8) + ext;

        try {
            Path dir = Paths.get(uploadDir, "products").toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to store image", e);
        }

        ProductImage image = ProductImage.builder()
                .product(product)
                .url(urlPrefix + "/products/" + filename)
                .altText(altText != null ? altText : product.getName())
                .primary(primary)
                .displayOrder(product.getImages().size())
                .build();

        return ImageDto.from(imageRepository.save(image));
    }

    @Transactional
    @CacheEvict(value = {"products", "trending", "categories"}, allEntries = true)
    public void delete(Long imageId) {
        if (!imageRepository.existsById(imageId)) {
            throw ResourceNotFoundException.of("ProductImage", imageId);
        }
        imageRepository.deleteById(imageId);
    }
}

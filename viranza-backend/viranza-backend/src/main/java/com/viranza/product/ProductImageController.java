package com.viranza.product;

import com.viranza.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import static com.viranza.product.ProductDtos.ImageDto;

@Tag(name = "Product Images", description = "Upload and manage product images (admin)")
@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductImageController {

    private final ProductImageService productImageService;

    @Operation(summary = "[Admin] Upload an image for a product")
    @PostMapping(value = "/{id}/images", consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<ImageDto>> upload(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "primary", required = false, defaultValue = "false") boolean primary,
            @RequestParam(value = "altText", required = false) String altText
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Image uploaded", productImageService.store(id, file, primary, altText)));
    }

    @Operation(summary = "[Admin] Delete a product image")
    @DeleteMapping("/images/{imageId}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long imageId) {
        productImageService.delete(imageId);
        return ResponseEntity.ok(ApiResponse.message("Image deleted"));
    }
}

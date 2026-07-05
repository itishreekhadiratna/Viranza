-- ═══════════════════════════════════════════════════════════════════
--  VIRANZA — Real catalogue: product images + full 12-product catalogue
--  Migration: V3__product_images_and_catalogue.sql
--
--  Every image in assets/initial-products is shipped on the classpath at
--  /static/product-images/pNN.jpeg and served at /api/product-images/pNN.jpeg.
--  Each of the 12 images maps to exactly one product.
-- ═══════════════════════════════════════════════════════════════════

-- ── Primary images for the six catalogue products from V2 ──────────
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p01.jpeg', 'Oversized Premium Hoodie — Shadow Black', 0, 1
    FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p02.jpeg', 'Gold Trim Co-Ord Set — Ivory', 0, 1
    FROM products WHERE slug = 'gold-trim-coord-set-ivory';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p03.jpeg', 'Utility Cargo Jacket — Onyx', 0, 1
    FROM products WHERE slug = 'utility-cargo-jacket-onyx';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p04.jpeg', 'Structured Oversized Blazer — Charcoal', 0, 1
    FROM products WHERE slug = 'structured-oversized-blazer-charcoal';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p05.jpeg', 'Ribbed Crop Top — Gold', 0, 1
    FROM products WHERE slug = 'ribbed-crop-top-gold';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p06.jpeg', 'Slim-Fit Tailored Trousers — Onyx', 0, 1
    FROM products WHERE slug = 'slim-fit-tailored-trousers-onyx';

-- ── Variants for the V2 products that shipped without any ──────────
-- Gold Trim Co-Ord Set
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS', 'Ivory', '#F5F5DC', 4, 'VR-COORD-IVY-XS' FROM products WHERE slug = 'gold-trim-coord-set-ivory' UNION ALL
SELECT id, 'S',  'Ivory', '#F5F5DC', 9, 'VR-COORD-IVY-S'  FROM products WHERE slug = 'gold-trim-coord-set-ivory' UNION ALL
SELECT id, 'M',  'Ivory', '#F5F5DC', 6, 'VR-COORD-IVY-M'  FROM products WHERE slug = 'gold-trim-coord-set-ivory' UNION ALL
SELECT id, 'L',  'Ivory', '#F5F5DC', 2, 'VR-COORD-IVY-L'  FROM products WHERE slug = 'gold-trim-coord-set-ivory';

-- Structured Oversized Blazer
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS', 'Charcoal', '#36454F', 2, 'VR-BLZ-CHR-XS' FROM products WHERE slug = 'structured-oversized-blazer-charcoal' UNION ALL
SELECT id, 'S',  'Charcoal', '#36454F', 5, 'VR-BLZ-CHR-S'  FROM products WHERE slug = 'structured-oversized-blazer-charcoal' UNION ALL
SELECT id, 'M',  'Charcoal', '#36454F', 7, 'VR-BLZ-CHR-M'  FROM products WHERE slug = 'structured-oversized-blazer-charcoal' UNION ALL
SELECT id, 'L',  'Charcoal', '#36454F', 4, 'VR-BLZ-CHR-L'  FROM products WHERE slug = 'structured-oversized-blazer-charcoal' UNION ALL
SELECT id, 'XL', 'Charcoal', '#36454F', 3, 'VR-BLZ-CHR-XL' FROM products WHERE slug = 'structured-oversized-blazer-charcoal';

-- Ribbed Crop Top
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS', 'Gold', '#D4AF37', 8,  'VR-CROP-GLD-XS' FROM products WHERE slug = 'ribbed-crop-top-gold' UNION ALL
SELECT id, 'S',  'Gold', '#D4AF37', 15, 'VR-CROP-GLD-S'  FROM products WHERE slug = 'ribbed-crop-top-gold' UNION ALL
SELECT id, 'M',  'Gold', '#D4AF37', 12, 'VR-CROP-GLD-M'  FROM products WHERE slug = 'ribbed-crop-top-gold' UNION ALL
SELECT id, 'L',  'Gold', '#D4AF37', 6,  'VR-CROP-GLD-L'  FROM products WHERE slug = 'ribbed-crop-top-gold';

-- Slim-Fit Tailored Trousers
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, '30', 'Onyx', '#0A0A0A', 9,  'VR-TRS-ONX-30' FROM products WHERE slug = 'slim-fit-tailored-trousers-onyx' UNION ALL
SELECT id, '32', 'Onyx', '#0A0A0A', 11, 'VR-TRS-ONX-32' FROM products WHERE slug = 'slim-fit-tailored-trousers-onyx' UNION ALL
SELECT id, '34', 'Onyx', '#0A0A0A', 7,  'VR-TRS-ONX-34' FROM products WHERE slug = 'slim-fit-tailored-trousers-onyx' UNION ALL
SELECT id, '36', 'Onyx', '#0A0A0A', 3,  'VR-TRS-ONX-36' FROM products WHERE slug = 'slim-fit-tailored-trousers-onyx';

-- ── Six additional products, one per remaining image (p07–p12) ─────
INSERT IGNORE INTO products (name, subtitle, slug, description, category_id, brand, base_price, original_price, discount_percent, gender, status, is_new_arrival, is_best_seller, avg_rating, review_count, units_sold)
VALUES
('Classic Cotton Crew Tee', 'Off-White',
 'classic-cotton-crew-tee-off-white',
 '180 GSM combed cotton crew-neck tee with a clean regular fit. Reinforced collar, tonal VIRANZA chest embroidery. A wardrobe essential.',
 (SELECT id FROM categories WHERE slug = 'men-tshirts'),
 'VIRANZA', 999.00, 1299.00, 23, 'MEN', 'ACTIVE', 0, 1, 4.60, 268, 1420),

('Heritage Flannel Shirt', 'Rust Check',
 'heritage-flannel-shirt-rust-check',
 'Brushed cotton flannel shirt in a warm rust check. Relaxed fit, corozo buttons, single chest pocket. Soft, breathable, made to layer.',
 (SELECT id FROM categories WHERE slug = 'men-shirts'),
 'VIRANZA', 2199.00, 2799.00, 21, 'MEN', 'ACTIVE', 1, 0, 4.70, 132, 388),

('Essential Pullover Hoodie', 'Heather Grey',
 'essential-pullover-hoodie-heather-grey',
 '280 GSM fleece-back pullover hoodie with a double-layer hood and kangaroo pocket. Everyday comfort in a clean unisex silhouette.',
 (SELECT id FROM categories WHERE slug = 'unisex-hoodies'),
 'VIRANZA', 1899.00, 2499.00, 24, 'UNISEX', 'ACTIVE', 0, 1, 4.80, 214, 964),

('Satin Slip Dress', 'Champagne',
 'satin-slip-dress-champagne',
 'Bias-cut satin slip dress with adjustable straps and a fluid drape. Midi length, cowl neckline. Effortless evening elegance.',
 (SELECT id FROM categories WHERE slug = 'women-dresses'),
 'VIRANZA', 2899.00, 3599.00, 19, 'WOMEN', 'ACTIVE', 1, 0, 4.75, 156, 502),

('Hand-Block Kurti', 'Indigo',
 'hand-block-kurti-indigo',
 'Breathable cotton kurti with traditional hand-block indigo print. Straight fit, side slits, three-quarter sleeves. Artisan-crafted.',
 (SELECT id FROM categories WHERE slug = 'women-kurtis'),
 'VIRANZA', 1499.00, NULL, 0, 'WOMEN', 'ACTIVE', 0, 0, 4.65, 189, 731),

('Signature Oversized Tee', 'Jet Black',
 'signature-oversized-tee-jet-black',
 '240 GSM heavyweight oversized tee with dropped shoulders and a boxy hem. Minimal tonal branding. The VIRANZA streetwear staple.',
 (SELECT id FROM categories WHERE slug = 'unisex-oversized'),
 'VIRANZA', 1299.00, 1699.00, 24, 'UNISEX', 'ACTIVE', 1, 1, 4.90, 401, 1988);

-- ── Images for the six new products ────────────────────────────────
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p07.jpeg', 'Classic Cotton Crew Tee — Off-White', 0, 1
    FROM products WHERE slug = 'classic-cotton-crew-tee-off-white';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p08.jpeg', 'Heritage Flannel Shirt — Rust Check', 0, 1
    FROM products WHERE slug = 'heritage-flannel-shirt-rust-check';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p09.jpeg', 'Essential Pullover Hoodie — Heather Grey', 0, 1
    FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p10.jpeg', 'Satin Slip Dress — Champagne', 0, 1
    FROM products WHERE slug = 'satin-slip-dress-champagne';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p11.jpeg', 'Hand-Block Kurti — Indigo', 0, 1
    FROM products WHERE slug = 'hand-block-kurti-indigo';
INSERT INTO product_images (product_id, url, alt_text, display_order, is_primary)
SELECT id, '/api/product-images/p12.jpeg', 'Signature Oversized Tee — Jet Black', 0, 1
    FROM products WHERE slug = 'signature-oversized-tee-jet-black';

-- ── Variants for the six new products ──────────────────────────────
-- Classic Cotton Crew Tee
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'S',  'Off-White', '#F5F5F0', 14, 'VR-TEE-OFW-S'  FROM products WHERE slug = 'classic-cotton-crew-tee-off-white' UNION ALL
SELECT id, 'M',  'Off-White', '#F5F5F0', 22, 'VR-TEE-OFW-M'  FROM products WHERE slug = 'classic-cotton-crew-tee-off-white' UNION ALL
SELECT id, 'L',  'Off-White', '#F5F5F0', 18, 'VR-TEE-OFW-L'  FROM products WHERE slug = 'classic-cotton-crew-tee-off-white' UNION ALL
SELECT id, 'XL', 'Off-White', '#F5F5F0', 9,  'VR-TEE-OFW-XL' FROM products WHERE slug = 'classic-cotton-crew-tee-off-white';

-- Heritage Flannel Shirt
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'S',  'Rust', '#8B4A2F', 6,  'VR-FLN-RST-S'  FROM products WHERE slug = 'heritage-flannel-shirt-rust-check' UNION ALL
SELECT id, 'M',  'Rust', '#8B4A2F', 10, 'VR-FLN-RST-M'  FROM products WHERE slug = 'heritage-flannel-shirt-rust-check' UNION ALL
SELECT id, 'L',  'Rust', '#8B4A2F', 8,  'VR-FLN-RST-L'  FROM products WHERE slug = 'heritage-flannel-shirt-rust-check' UNION ALL
SELECT id, 'XL', 'Rust', '#8B4A2F', 4,  'VR-FLN-RST-XL' FROM products WHERE slug = 'heritage-flannel-shirt-rust-check';

-- Essential Pullover Hoodie
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'S',   'Heather Grey', '#8A8A8A', 12, 'VR-EHD-GRY-S'   FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey' UNION ALL
SELECT id, 'M',   'Heather Grey', '#8A8A8A', 16, 'VR-EHD-GRY-M'   FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey' UNION ALL
SELECT id, 'L',   'Heather Grey', '#8A8A8A', 11, 'VR-EHD-GRY-L'   FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey' UNION ALL
SELECT id, 'XL',  'Heather Grey', '#8A8A8A', 7,  'VR-EHD-GRY-XL'  FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey' UNION ALL
SELECT id, 'XXL', 'Heather Grey', '#8A8A8A', 3,  'VR-EHD-GRY-XXL' FROM products WHERE slug = 'essential-pullover-hoodie-heather-grey';

-- Satin Slip Dress
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS', 'Champagne', '#E7D9B8', 5,  'VR-SLP-CHM-XS' FROM products WHERE slug = 'satin-slip-dress-champagne' UNION ALL
SELECT id, 'S',  'Champagne', '#E7D9B8', 9,  'VR-SLP-CHM-S'  FROM products WHERE slug = 'satin-slip-dress-champagne' UNION ALL
SELECT id, 'M',  'Champagne', '#E7D9B8', 7,  'VR-SLP-CHM-M'  FROM products WHERE slug = 'satin-slip-dress-champagne' UNION ALL
SELECT id, 'L',  'Champagne', '#E7D9B8', 3,  'VR-SLP-CHM-L'  FROM products WHERE slug = 'satin-slip-dress-champagne';

-- Hand-Block Kurti
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'S',  'Indigo', '#3F4C73', 10, 'VR-KRT-IND-S'  FROM products WHERE slug = 'hand-block-kurti-indigo' UNION ALL
SELECT id, 'M',  'Indigo', '#3F4C73', 13, 'VR-KRT-IND-M'  FROM products WHERE slug = 'hand-block-kurti-indigo' UNION ALL
SELECT id, 'L',  'Indigo', '#3F4C73', 8,  'VR-KRT-IND-L'  FROM products WHERE slug = 'hand-block-kurti-indigo' UNION ALL
SELECT id, 'XL', 'Indigo', '#3F4C73', 4,  'VR-KRT-IND-XL' FROM products WHERE slug = 'hand-block-kurti-indigo';

-- Signature Oversized Tee
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS',  'Jet Black', '#0A0A0A', 6,  'VR-SOT-BLK-XS'  FROM products WHERE slug = 'signature-oversized-tee-jet-black' UNION ALL
SELECT id, 'S',   'Jet Black', '#0A0A0A', 18, 'VR-SOT-BLK-S'   FROM products WHERE slug = 'signature-oversized-tee-jet-black' UNION ALL
SELECT id, 'M',   'Jet Black', '#0A0A0A', 24, 'VR-SOT-BLK-M'   FROM products WHERE slug = 'signature-oversized-tee-jet-black' UNION ALL
SELECT id, 'L',   'Jet Black', '#0A0A0A', 15, 'VR-SOT-BLK-L'   FROM products WHERE slug = 'signature-oversized-tee-jet-black' UNION ALL
SELECT id, 'XL',  'Jet Black', '#0A0A0A', 10, 'VR-SOT-BLK-XL'  FROM products WHERE slug = 'signature-oversized-tee-jet-black' UNION ALL
SELECT id, 'XXL', 'Jet Black', '#0A0A0A', 4,  'VR-SOT-BLK-XXL' FROM products WHERE slug = 'signature-oversized-tee-jet-black';

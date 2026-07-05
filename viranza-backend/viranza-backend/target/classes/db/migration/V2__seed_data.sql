-- ═══════════════════════════════════════════════════════════════════
--  VIRANZA — Seed Data
--  Migration: V2__seed_data.sql
-- ═══════════════════════════════════════════════════════════════════

-- ── Admin user (password: Admin@1234) ──────────────────────────────
-- BCrypt hash generated at cost 12. Change password immediately in production.
INSERT IGNORE INTO users (email, password_hash, full_name, role, is_verified, is_active)
VALUES ('admin@viranza.com',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/9YfjI8QKFdXPHzlLe',
        'VIRANZA Admin', 'ADMIN', 1, 1);

-- ── Categories ─────────────────────────────────────────────────────
INSERT IGNORE INTO categories (name, slug, icon, gender, display_order) VALUES
('T-Shirts',  'men-tshirts',   'ti-shirt',    'MEN',   1),
('Shirts',    'men-shirts',    'ti-shirt',    'MEN',   2),
('Hoodies',   'men-hoodies',   'ti-shirt',    'MEN',   3),
('Jackets',   'men-jackets',   'ti-coat',     'MEN',   4),
('Jeans',     'men-jeans',     'ti-hanger',   'MEN',   5),
('Trousers',  'men-trousers',  'ti-hanger',   'MEN',   6),
('Tops',      'women-tops',    'ti-shirt',    'WOMEN', 7),
('Dresses',   'women-dresses', 'ti-dress',    'WOMEN', 8),
('Kurtis',    'women-kurtis',  'ti-dress',    'WOMEN', 9),
('Co-Ords',   'women-coords',  'ti-hanger',   'WOMEN', 10),
('Oversized T-Shirts', 'unisex-oversized', 'ti-shirt', 'UNISEX', 11),
('Hoodies',   'unisex-hoodies','ti-shirt',    'UNISEX', 12),
('Streetwear','unisex-street', 'ti-hanger',   'UNISEX', 13),
('Caps',      'accessories-caps',       'ti-sun',         NULL, 14),
('Sunglasses','accessories-sunglasses', 'ti-sunglasses',  NULL, 15),
('Bags',      'accessories-bags',       'ti-backpack',    NULL, 16);

-- ── Sample Coupons ──────────────────────────────────────────────────
INSERT IGNORE INTO coupons (code, discount_type, discount_value, min_order_value, per_user_limit, description, valid_until) VALUES
('VIRANZA10',  'PERCENT', 10.00, 0.00,    1, '10% off any order — new customers',  DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('FIRST200',   'FLAT',   200.00, 500.00,  1, 'Flat ₹200 off your first order',      DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('STYLE500',   'FLAT',   500.00, 3000.00, 1, 'Flat ₹500 off orders above ₹3,000',  DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('WELCOME15',  'PERCENT', 15.00, 1000.00, 1, '15% off — welcome gift',              DATE_ADD(NOW(), INTERVAL 6 MONTH)),
('VIRANZA20',  'PERCENT', 20.00, 5000.00, 1, '20% off orders above ₹5,000',        DATE_ADD(NOW(), INTERVAL 3 MONTH));

-- ── Sample Products ──────────────────────────────────────────────────
INSERT IGNORE INTO products (name, subtitle, slug, description, category_id, brand, base_price, original_price, discount_percent, gender, status, is_new_arrival, is_best_seller, avg_rating, review_count, units_sold)
VALUES
('Oversized Premium Hoodie', 'Shadow Black',
 'oversized-premium-hoodie-shadow-black',
 '320 GSM premium cotton blend. Relaxed unisex fit with kangaroo pocket, ribbed cuffs and hem. Pre-shrunk, machine washable.',
 (SELECT id FROM categories WHERE slug = 'unisex-hoodies'),
 'VIRANZA', 2499.00, 3999.00, 37, 'UNISEX', 'ACTIVE', 0, 1, 4.90, 312, 1840),

('Gold Trim Co-Ord Set', 'Ivory',
 'gold-trim-coord-set-ivory',
 'Elevated co-ord set featuring gold metallic trim detail. Relaxed crop top and wide-leg trousers in premium viscose blend.',
 (SELECT id FROM categories WHERE slug = 'women-coords'),
 'VIRANZA', 3299.00, NULL, 0, 'WOMEN', 'ACTIVE', 1, 0, 4.80, 187, 623),

('Utility Cargo Jacket', 'Onyx',
 'utility-cargo-jacket-onyx',
 'Heavy-duty twill cargo jacket with six utility pockets. Relaxed oversized fit, zip closure, storm flap.',
 (SELECT id FROM categories WHERE slug = 'men-jackets'),
 'VIRANZA', 4799.00, 5999.00, 20, 'MEN', 'ACTIVE', 0, 1, 4.70, 94, 412),

('Structured Oversized Blazer', 'Charcoal',
 'structured-oversized-blazer-charcoal',
 'Unisex blazer with dropped shoulders and structured lapels. Premium polyester-viscose blend, full lining.',
 (SELECT id FROM categories WHERE slug = 'unisex-street'),
 'VIRANZA', 5499.00, 6999.00, 21, 'UNISEX', 'ACTIVE', 1, 0, 4.90, 56, 198),

('Ribbed Crop Top', 'Gold',
 'ribbed-crop-top-gold',
 'Stretch ribbed fabric in metallic gold. Fitted crop silhouette, scoop neck, seamless construction.',
 (SELECT id FROM categories WHERE slug = 'women-tops'),
 'VIRANZA', 1299.00, 1799.00, 28, 'WOMEN', 'ACTIVE', 0, 0, 4.60, 231, 987),

('Slim-Fit Tailored Trousers', 'Onyx',
 'slim-fit-tailored-trousers-onyx',
 'Tailored slim-fit trousers in premium twill. Flat front, side pockets, pressed centre crease.',
 (SELECT id FROM categories WHERE slug = 'men-trousers'),
 'VIRANZA', 2999.00, NULL, 0, 'MEN', 'ACTIVE', 1, 0, 4.80, 143, 534);

-- ── Product Variants ──────────────────────────────────────────────
-- Hoodie variants
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'XS', 'Shadow Black', '#0A0A0A', 5,  CONCAT('VR-HOODIE-BLK-XS') FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black' UNION ALL
SELECT id, 'S',  'Shadow Black', '#0A0A0A', 12, CONCAT('VR-HOODIE-BLK-S')  FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black' UNION ALL
SELECT id, 'M',  'Shadow Black', '#0A0A0A', 8,  CONCAT('VR-HOODIE-BLK-M')  FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black' UNION ALL
SELECT id, 'L',  'Shadow Black', '#0A0A0A', 3,  CONCAT('VR-HOODIE-BLK-L')  FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black' UNION ALL
SELECT id, 'XL', 'Shadow Black', '#0A0A0A', 7,  CONCAT('VR-HOODIE-BLK-XL') FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black' UNION ALL
SELECT id, 'XXL','Shadow Black', '#0A0A0A', 2,  CONCAT('VR-HOODIE-BLK-XXL')FROM products WHERE slug = 'oversized-premium-hoodie-shadow-black';

-- Cargo jacket variants
INSERT IGNORE INTO product_variants (product_id, size, color, color_hex, stock_qty, sku)
SELECT id, 'S',  'Onyx', '#0A0A0A', 3,  'VR-CARGO-ONX-S'  FROM products WHERE slug = 'utility-cargo-jacket-onyx' UNION ALL
SELECT id, 'M',  'Onyx', '#0A0A0A', 11, 'VR-CARGO-ONX-M'  FROM products WHERE slug = 'utility-cargo-jacket-onyx' UNION ALL
SELECT id, 'L',  'Onyx', '#0A0A0A', 8,  'VR-CARGO-ONX-L'  FROM products WHERE slug = 'utility-cargo-jacket-onyx' UNION ALL
SELECT id, 'XL', 'Onyx', '#0A0A0A', 5,  'VR-CARGO-ONX-XL' FROM products WHERE slug = 'utility-cargo-jacket-onyx' UNION ALL
SELECT id, 'XXL','Onyx', '#0A0A0A', 1,  'VR-CARGO-ONX-XXL'FROM products WHERE slug = 'utility-cargo-jacket-onyx';

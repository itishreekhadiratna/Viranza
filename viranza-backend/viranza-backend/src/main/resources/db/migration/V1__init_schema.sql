-- ═══════════════════════════════════════════════════════════════════
--  VIRANZA (ବିରାଞ୍ଜା) — Complete Database Schema
--  Migration: V1__init_schema.sql
-- ═══════════════════════════════════════════════════════════════════

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ── Users ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    full_name     VARCHAR(100),
    phone         VARCHAR(15),
    google_id     VARCHAR(255),
    role          ENUM('CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    is_verified   TINYINT(1) NOT NULL DEFAULT 0,
    is_active     TINYINT(1) NOT NULL DEFAULT 1,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    TIMESTAMP(6),
    INDEX idx_users_email (email),
    INDEX idx_users_google (google_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── OTP Verifications ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS otp_verifications (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    email      VARCHAR(255) NOT NULL,
    code       VARCHAR(6) NOT NULL,
    purpose    ENUM('SIGNUP_VERIFICATION','PASSWORD_RESET','LOGIN_2FA') NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    used       TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_otp_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Categories ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    slug          VARCHAR(120) NOT NULL UNIQUE,
    icon          VARCHAR(50),
    gender        ENUM('MEN','WOMEN','UNISEX'),
    display_order INT NOT NULL DEFAULT 0,
    is_active     TINYINT(1) NOT NULL DEFAULT 1,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Products ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    subtitle         VARCHAR(255),
    slug             VARCHAR(280) NOT NULL UNIQUE,
    description      TEXT,
    category_id      BIGINT,
    brand            VARCHAR(100) NOT NULL DEFAULT 'VIRANZA',
    base_price       DECIMAL(10,2) NOT NULL,
    original_price   DECIMAL(10,2),
    discount_percent INT DEFAULT 0,
    gender           ENUM('MEN','WOMEN','UNISEX') NOT NULL,
    status           ENUM('ACTIVE','DRAFT','OUT_OF_STOCK','DISCONTINUED') NOT NULL DEFAULT 'ACTIVE',
    sku_prefix       VARCHAR(50),
    is_new_arrival   TINYINT(1) NOT NULL DEFAULT 0,
    is_best_seller   TINYINT(1) NOT NULL DEFAULT 0,
    avg_rating       DECIMAL(3,2) NOT NULL DEFAULT 0.00,
    review_count     INT NOT NULL DEFAULT 0,
    units_sold       INT NOT NULL DEFAULT 0,
    created_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       TIMESTAMP(6),
    INDEX idx_products_slug     (slug),
    INDEX idx_products_gender   (gender),
    INDEX idx_products_status   (status),
    INDEX idx_products_category (category_id),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Product Variants ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_variants (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    size       VARCHAR(10) NOT NULL,
    color      VARCHAR(50),
    color_hex  VARCHAR(7),
    stock_qty  INT NOT NULL DEFAULT 0,
    sku        VARCHAR(100) NOT NULL UNIQUE,
    INDEX idx_variants_product (product_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Product Images ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id    BIGINT NOT NULL,
    url           VARCHAR(500) NOT NULL,
    alt_text      VARCHAR(255),
    display_order INT NOT NULL DEFAULT 0,
    is_primary    TINYINT(1) NOT NULL DEFAULT 0,
    INDEX idx_images_product (product_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Coupons ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    code                VARCHAR(50) NOT NULL UNIQUE,
    discount_type       ENUM('FLAT','PERCENT') NOT NULL,
    discount_value      DECIMAL(10,2) NOT NULL,
    min_order_value     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    max_discount_amount DECIMAL(10,2),
    usage_limit         INT,
    usage_count         INT NOT NULL DEFAULT 0,
    per_user_limit      INT NOT NULL DEFAULT 1,
    valid_from          TIMESTAMP(6),
    valid_until         TIMESTAMP(6),
    is_active           TINYINT(1) NOT NULL DEFAULT 1,
    description         VARCHAR(255),
    created_at          TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at          TIMESTAMP(6),
    INDEX idx_coupons_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Coupon Usages ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupon_usages (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    coupon_id  BIGINT NOT NULL,
    user_id    BIGINT NOT NULL,
    order_id   BIGINT,
    used_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    FOREIGN KEY (coupon_id) REFERENCES coupons(id),
    FOREIGN KEY (user_id)   REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Addresses ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT NOT NULL,
    full_name        VARCHAR(150) NOT NULL,
    phone            VARCHAR(15) NOT NULL,
    line1            VARCHAR(255) NOT NULL,
    line2            VARCHAR(255),
    city             VARCHAR(100) NOT NULL,
    state            VARCHAR(100) NOT NULL,
    pincode          VARCHAR(10) NOT NULL,
    address_type     VARCHAR(20) DEFAULT 'Home',
    is_default       TINYINT(1) NOT NULL DEFAULT 0,
    created_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       TIMESTAMP(6),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Carts ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE,
    coupon_code VARCHAR(50),
    created_at  TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  TIMESTAMP(6),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Cart Items ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id      BIGINT NOT NULL,
    variant_id   BIGINT NOT NULL,
    quantity     INT NOT NULL DEFAULT 1,
    price_at_add DECIMAL(10,2) NOT NULL,
    UNIQUE KEY uq_cart_variant (cart_id, variant_id),
    FOREIGN KEY (cart_id)    REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Orders ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id              BIGINT NOT NULL,
    order_number         VARCHAR(30) NOT NULL UNIQUE,
    status               ENUM('PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED',
                              'CANCELLED','RETURN_REQUESTED','RETURNED','EXCHANGE_REQUESTED')
                         NOT NULL DEFAULT 'PENDING',
    subtotal             DECIMAL(10,2) NOT NULL,
    discount_amount      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    shipping_amount      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount         DECIMAL(10,2) NOT NULL,
    coupon_code          VARCHAR(50),
    razorpay_order_id    VARCHAR(100),
    razorpay_payment_id  VARCHAR(100),
    payment_method       ENUM('RAZORPAY','UPI','NET_BANKING','CREDIT_CARD','DEBIT_CARD','COD'),
    payment_status       ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    shipping_name        VARCHAR(150),
    shipping_phone       VARCHAR(15),
    shipping_line1       VARCHAR(255),
    shipping_line2       VARCHAR(255),
    shipping_city        VARCHAR(100),
    shipping_state       VARCHAR(100),
    shipping_pincode     VARCHAR(10),
    tracking_id          VARCHAR(100),
    notes                VARCHAR(500),
    created_at           TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           TIMESTAMP(6),
    INDEX idx_orders_user       (user_id),
    INDEX idx_orders_status     (status),
    INDEX idx_orders_razorpay   (razorpay_order_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Order Items ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id     BIGINT NOT NULL,
    variant_id   BIGINT NOT NULL,
    product_name VARCHAR(300) NOT NULL,
    quantity     INT NOT NULL,
    unit_price   DECIMAL(10,2) NOT NULL,
    line_total   DECIMAL(10,2) NOT NULL,
    size         VARCHAR(10),
    color        VARCHAR(50),
    FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Wishlists ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wishlists (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    UNIQUE KEY uq_wishlist_user_product (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Reviews ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT NOT NULL,
    product_id       BIGINT NOT NULL,
    rating           INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment          TEXT,
    image_url        VARCHAR(500),
    verified_purchase TINYINT(1) NOT NULL DEFAULT 0,
    is_approved      TINYINT(1) NOT NULL DEFAULT 1,
    created_at       TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       TIMESTAMP(6),
    UNIQUE KEY uq_user_product_review (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

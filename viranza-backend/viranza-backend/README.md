# VIRANZA (ବିରାଞ୍ଜା) — Backend API

> **Wear Confidence** · Premium Fashion E-Commerce Platform

## Tech Stack

| Layer       | Technology                                |
|-------------|-------------------------------------------|
| Language    | Java 21                                   |
| Framework   | Spring Boot 3.3                           |
| Security    | Spring Security + JWT (JJWT 0.12)        |
| Database    | MySQL 8.0 + Flyway migrations            |
| ORM         | Spring Data JPA / Hibernate               |
| Cache       | Redis 7                                   |
| Payments    | Razorpay                                  |
| Docs        | SpringDoc OpenAPI (Swagger UI)            |
| Build       | Maven                                     |
| Container   | Docker + Docker Compose                   |

---

## Quick Start

### Prerequisites
- Java 21
- Maven 3.9+
- MySQL 8.0
- Redis 7

### 1. Clone and configure

```bash
git clone https://github.com/your-org/viranza.git
cd viranza/viranza-backend
cp .env.example .env
# Edit .env with your credentials
```

### 2. Run with Docker Compose (recommended)

```bash
# From project root
docker compose up -d
```

Services will be available at:
| Service           | URL                                       |
|-------------------|-------------------------------------------|
| Customer Frontend | http://localhost:3000                     |
| Admin Dashboard   | http://localhost:3001                     |
| Backend API       | http://localhost:8080/api                 |
| Swagger UI        | http://localhost:8080/api/swagger-ui.html |
| API Docs (JSON)   | http://localhost:8080/api/v3/api-docs     |

### 3. Run backend locally

```bash
# Set environment variables or update application.yml
export DB_HOST=localhost DB_PASSWORD=root JWT_SECRET=your-secret

mvn spring-boot:run
```

---

## Environment Variables

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=viranza_db
DB_USERNAME=root
DB_PASSWORD=your_password

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your-256-bit-minimum-secret-key-here

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

MAIL_HOST=smtp.gmail.com
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-app-password

GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

---

## API Reference

All endpoints are prefixed with `/api`. Authenticated routes require:
```
Authorization: Bearer <access_token>
```

### Auth
| Method | Endpoint                    | Auth | Description                   |
|--------|-----------------------------|------|-------------------------------|
| POST   | /auth/register              | ❌   | Create account                |
| POST   | /auth/login                 | ❌   | Email + password login        |
| POST   | /auth/google                | ❌   | Google OAuth login            |
| POST   | /auth/verify-otp            | ❌   | Verify signup OTP             |
| POST   | /auth/forgot-password       | ❌   | Request password reset OTP    |
| POST   | /auth/reset-password        | ❌   | Reset password with OTP       |
| POST   | /auth/refresh               | ❌   | Refresh access token          |
| GET    | /auth/me                    | ✅   | Get current user profile      |

### Products
| Method | Endpoint                    | Auth      | Description                   |
|--------|-----------------------------|-----------|-------------------------------|
| GET    | /products                   | ❌        | List/filter/search products   |
| GET    | /products/{slug}            | ❌        | Product detail                |
| GET    | /products/trending          | ❌        | Top 8 best sellers            |
| GET    | /products/new-arrivals      | ❌        | Latest drops                  |
| GET    | /products/{id}/similar      | ❌        | Similar products              |
| POST   | /products                   | 🔒 ADMIN  | Create product                |
| PATCH  | /products/{id}              | 🔒 ADMIN  | Update product                |
| DELETE | /products/{id}              | 🔒 ADMIN  | Delete product                |
| POST   | /products/{id}/variants     | 🔒 ADMIN  | Add size/color variant        |

### Cart
| Method | Endpoint                    | Auth | Description                   |
|--------|-----------------------------|------|-------------------------------|
| GET    | /cart                       | ✅   | Get cart with totals          |
| POST   | /cart/items                 | ✅   | Add item                      |
| PATCH  | /cart/items/{id}            | ✅   | Update item quantity          |
| DELETE | /cart/items/{id}            | ✅   | Remove item                   |
| POST   | /cart/coupon                | ✅   | Apply coupon code             |
| DELETE | /cart/coupon                | ✅   | Remove coupon                 |

### Orders
| Method | Endpoint                    | Auth | Description                   |
|--------|-----------------------------|------|-------------------------------|
| POST   | /orders                     | ✅   | Place order from cart         |
| GET    | /orders                     | ✅   | Order history                 |
| GET    | /orders/{id}                | ✅   | Order detail                  |
| POST   | /orders/{id}/cancel         | ✅   | Cancel order                  |
| POST   | /orders/{id}/return         | ✅   | Request return                |

### Payments
| Method | Endpoint                         | Auth | Description                |
|--------|----------------------------------|------|----------------------------|
| POST   | /payments/razorpay/create        | ✅   | Create Razorpay order      |
| POST   | /payments/razorpay/verify        | ✅   | Verify payment signature   |
| POST   | /payments/razorpay/webhook       | ❌   | Razorpay webhook receiver  |

### Admin (requires ROLE_ADMIN)
| Method | Endpoint                         | Description                |
|--------|----------------------------------|----------------------------|
| GET    | /admin/dashboard/stats           | Revenue, orders, customers |
| GET    | /admin/orders                    | All orders with filtering  |
| PATCH  | /admin/orders/{id}/status        | Update order status        |
| GET    | /admin/customers                 | All customers              |
| GET    | /admin/products/stats            | Product inventory stats    |

---

## Default Seed Data

After running the migrations, the following are available:

**Admin Account**
- Email: `admin@viranza.com`
- Password: `Admin@1234`  ← **Change immediately in production**

**Coupon Codes**
| Code         | Type    | Value | Min Order |
|--------------|---------|-------|-----------|
| `VIRANZA10`  | Percent | 10%   | ₹0        |
| `FIRST200`   | Flat    | ₹200  | ₹500      |
| `STYLE500`   | Flat    | ₹500  | ₹3,000    |
| `WELCOME15`  | Percent | 15%   | ₹1,000    |
| `VIRANZA20`  | Percent | 20%   | ₹5,000    |

---

## Project Structure

```
src/main/java/com/viranza/
├── ViranzaApplication.java
├── config/           # Security, JWT, Redis, Swagger, CORS
├── common/           # ApiResponse, PagedResponse, Auditable base
├── exception/        # Custom exceptions + GlobalExceptionHandler
├── auth/             # Registration, login, OTP, Google OAuth
├── user/             # User entity, service, response DTO
├── product/          # Product, Category, Variant, Image + CRUD
├── cart/             # Cart, CartItem, coupon application
├── order/            # Order lifecycle, status management
├── payment/          # Razorpay create + verify + webhook
├── coupon/           # Coupon validation and usage tracking
├── review/           # Product reviews with rating aggregation
├── address/          # User address book
└── admin/            # Dashboard stats, admin order/customer management

src/main/resources/
├── application.yml
└── db/migration/
    ├── V1__init_schema.sql   # Complete schema
    └── V2__seed_data.sql     # Admin user, categories, coupons, products
```

---

## Running Tests

```bash
mvn test
# Uses H2 in-memory DB — no MySQL required for tests
```

---

## Production Checklist

- [ ] Change admin password from seed data
- [ ] Set a strong `JWT_SECRET` (256+ bit random string)
- [ ] Configure real Razorpay live keys
- [ ] Set up Gmail App Password or SMTP relay for OTP emails
- [ ] Enable SSL/TLS on the Nginx reverse proxy
- [ ] Set `LOG_LEVEL=WARN` and `SQL_LOG_LEVEL=WARN`
- [ ] Configure Razorpay webhook URL in Razorpay dashboard

---

*Made with ❤️ in Bhubaneswar, India for VIRANZA — Wear Confidence*

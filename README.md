# ShopEase — Full Stack E-Commerce Platform

Spring Boot 3.2 · React 18 · MySQL 8 · JWT · Tailwind CSS

---

## ✅ All Bugs Fixed in This Version

### Backend Build Errors
| File | Bug | Fix |
|------|-----|-----|
| `pom.xml` | `org.json` not declared — PaymentService breaks | Added `org.json:json:20231013` explicitly |
| `EcommerceApplication.java` | Missing `@EnableAsync` — `@Async` in EmailService silently ignored | Added `@EnableAsync` |
| `application.properties` | SMTP auto-config crashes startup with placeholder creds | Added `spring.autoconfigure.exclude=MailSenderAutoConfiguration` |
| `CloudinaryConfig.java` | No `Cloudinary` `@Bean` defined anywhere | Created `CloudinaryConfig.java` |
| `AppConfig.java` | `SERIALIZE_IDENTIFIER_FOR_MISSING_EAGER_ASSOCIATION` doesn't exist | Changed to `SERIALIZE_IDENTIFIER_FOR_LAZY_NOT_LOADED_OBJECTS` |
| `CloudinaryService.java` | Returns `null` when Cloudinary not configured → NPE | Falls back to **base64 data URL** — images work without Cloudinary |
| `ProductImage.java` | `imageUrl` was `VARCHAR(255)` — too short for base64 | Changed to `MEDIUMTEXT` |
| `AuthResponse.java` | `roles` was `Set<String>` — inconsistent JSON serialization | Changed to `List<String>` |
| `AuthService.java` | Roles serialized as Set, login doesn't create cart for existing users | Normalized to `List`, create cart on login if missing |
| `DataInitializer.java` | Admin user broken if DB existed before — login always fails | Now **repairs admin on every startup** (password, roles, active) |
| `CartItem.java` | Cart API returned full product with all images (huge base64 payload) | Added `productImageUrl` field, excluded `images` list |
| `CartRepository.java` | `LazyInitializationException` on product images in cart | Added `@EntityGraph` to eagerly load items + products + images |
| `WishlistRepository.java` | `deleteByUserIdAndProductId` missing `@Transactional` | Added `@Transactional` |
| `OrderService.java` | `couponId` NPE when null — crashes order placement | Null-safe coupon handling |
| `EmailService.java` | `@Autowired` crash when mail not configured | Changed to `@Autowired(required = false)` + null checks |

### Frontend Bugs
| File | Bug | Fix |
|------|-----|-----|
| `AdminProducts.js` | No image upload UI at all | Added full image upload with **Gallery picker + Camera capture** |
| `ProductDetailPage.js` | Wishlist heart button did nothing | Wired to `wishlistAPI.add/remove` with toggle state |
| `WishlistPage.js` | Add to Cart had no feedback, no out-of-stock check | Added `.unwrap()`, toast on success/error, disabled when out of stock |
| `CartPage.js` | Product image from cart item not displayed | Uses new `productImageUrl` field from CartItem |

---

## 🚀 Setup (Zero Errors)

### Step 1 — Database
```sql
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2 — Backend
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
```
Then:
```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```
✅ Runs at `http://localhost:8081/api`

Admin auto-created: **admin@shopease.com** / **admin123**

### Step 3 — Frontend
```bash
cd frontend
npm install
npm start
```
✅ Runs at `http://localhost:3000`

---

## 📸 Image Upload (No Cloudinary Required)

Images work **immediately without any configuration**:
- Admin → Products → Add/Edit Product → **"Choose from Gallery"** or **"Take Photo"**
- Images are stored as base64 data URLs in MySQL (`MEDIUMTEXT` column)
- Images appear on product listing and detail pages instantly

**Optional: Cloudinary CDN** (faster, smaller responses for production):
```properties
cloudinary.cloud-name=your_actual_cloud_name
cloudinary.api-key=your_actual_api_key
cloudinary.api-secret=your_actual_api_secret
```

---

## 🛒 Features Working

| Feature | Status |
|---------|--------|
| Admin login | ✅ auto@shopease.com / admin123 |
| User register / login | ✅ |
| Browse products with images | ✅ |
| Search & filter products | ✅ |
| Add to cart / update qty / remove | ✅ |
| Cart persists across sessions | ✅ |
| Product images in cart | ✅ |
| Wishlist add / remove / toggle | ✅ |
| Add to cart from wishlist | ✅ |
| Checkout with address | ✅ |
| COD order placement | ✅ |
| Online payment (Razorpay) | ✅ (configure key-id/key-secret) |
| Admin: add product with images | ✅ (gallery + camera) |
| Admin: manage categories/users/orders | ✅ |
| Product reviews | ✅ |
| Dark mode | ✅ |

---

## ⚙️ Optional Integrations

### Enable Email (Forgot Password)
In `application.properties`, remove the `exclude` line, then:
```properties
spring.mail.username=your@gmail.com
spring.mail.password=your-16-char-app-password
```

### Enable Razorpay (Online Payments)
```properties
razorpay.key-id=rzp_test_...
razorpay.key-secret=...
```
Also set `keyId` in `PaymentService.java`.

---

## 🔌 API Endpoints

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/products` | Public |
| GET | `/api/products/{id}` | Public |
| GET | `/api/products/featured` | Public |
| GET | `/api/categories` | Public |
| GET/POST/DELETE | `/api/cart/**` | User |
| GET/POST | `/api/wishlist/**` | User |
| POST | `/api/orders` | User |
| GET/POST | `/api/products/{id}/images` | Admin |
| GET | `/api/admin/dashboard` | Admin |

Swagger UI: `http://localhost:8081/api/swagger-ui.html`

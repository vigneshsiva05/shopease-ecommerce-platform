# ShopEase — Modern Editorial E-Commerce Platform

**Tagline:** *Discover More. Shop Better.*

ShopEase is a full-stack MERN e-commerce platform designed with an editorial retail aesthetic, clean Forest Green & Warm Terracotta design tokens, responsive storefront & mobile navigation, real MongoDB persistence, secure HTTP-only cookie JWT authentication, atomic stock updates, and a protected Admin Console with Recharts analytics.

---

## Features

### Customer Storefront
- **Editorial Home Page:** Split asymmetrical hero, 6 curated categories, featured product grid, horizontal New Arrivals carousel, promotional banner, trust pillars, and MongoDB-backed newsletter signup (`WELCOME10` offer).
- **Shop & Catalog:** Breadcrumbs, live debounced search with suggestions dropdown (products + categories), category/price/rating/availability/discount filters, 5 sort modes, URL-synced query state, responsive 2/3/4 column grid, pagination, and Load More.
- **Product Details:** Thumbnail gallery switcher, hover zoom, stock indicator, quantity guard (never exceeds stock), add-to-cart, wishlist toggle, description/specifications tabs, customer reviews with star distribution & verified-purchase badge, and related products.
- **Shopping Cart:** Guest cart (`localStorage`) that automatically merges into MongoDB on login, quantity controls, item removal, clear-cart confirmation dialog, free-shipping progress bar ($75 threshold), and live order summary.
- **Checkout & Order Confirmation:** Two-column checkout with React Hook Form + Zod validation, backend-verified promo codes (`WELCOME10`, `SAVE15`), idempotency key preventing duplicate orders, atomic stock decrement with compensation rollback, Cash on Delivery and clearly labeled Simulated Demo Payment (no real card credentials collected), and genuine server-persisted order confirmation.
- **My Orders:** Complete customer order history, order detail modal with fulfillment timeline, and cancellation for eligible orders (`Pending`, `Confirmed`, `Processing`) with automatic stock restoration.
- **Wishlist:** Persistent MongoDB wishlist for signed-in shoppers with quick add-to-cart and removal.
- **Authentication:** Secure registration, login with show/hide password and Remember Me, HTTP-only SameSite JWT cookies, bcryptjs password hashing, and protected routes.

### Admin Panel (`/admin`)
- Protected strictly by `admin` role middleware (public registration always creates `customer` accounts).
- **Dashboard Overview:** Live MongoDB aggregations for revenue, order count, average order value, total products, customers, monthly revenue area chart, category revenue bar chart, recent orders table, and low-stock alerts.
- **Product Management:** Search, filter by status/stock, create/edit modal, image URL management, inline stock increment/decrement controls, and delete confirmation.
- **Category Management:** Create, edit, toggle visibility, and delete unlinked categories.
- **Order Management:** Filter by status, search orders/customers, inspect details modal, and transition fulfillment statuses (cancelling automatically restores stock).
- **Customer Management:** Customer directory with lifetime order count, spend, and order-history inspection modal.

---

## Design System

| Token | Value | Usage |
| --- | --- | --- |
| Primary Brand (Forest Green) | `#285B4A` | Primary buttons, links, active states, announcement bar |
| Primary Hover | `#1F493B` | Hover state for brand buttons |
| Accent (Warm Terracotta) | `#C47759` | Discount badges, wishlist hearts, subtle editorial highlights |
| Main Background | `#F7F6F2` | Global warm neutral canvas |
| Card Background | `#FFFFFF` | Product cards, forms, modals, summary panels |
| Muted Background | `#EFEEE8` | Image placeholders, subtle pills, skeletons |
| Primary Text | `#191B19` | Headings and body text |
| Secondary Text | `#737873` | Captions, metadata, helper labels |
| Border | `#E7E7E1` | Hairline dividers and card outlines |
| Success / Warning / Error | `#23845B` / `#D69A36` / `#C94B4B` | Status indicators and feedback |

**Typography:** `Manrope` for headings and product titles; `Inter` for UI copy and controls.

---

## Technology Stack

- **Frontend:** React 18, Vite 6, JavaScript, Tailwind CSS 3, React Router DOM 7, Axios, Lucide React, React Hot Toast, React Hook Form, Zod, Framer Motion, Recharts, ESLint.
- **Backend:** Node.js, Express 4, JavaScript (ESM), Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, Zod, `dotenv`.
- **Database:** MongoDB (supports MongoDB Atlas and local MongoDB).

---

## Folder Structure

```text
.
├── backend/
│   ├── config/db.js
│   ├── controllers/         # Auth, products, categories, cart, wishlist, orders, reviews, admin, newsletter
│   ├── middleware/          # Auth, RBAC, Zod validation, NoSQL sanitization, error handling
│   ├── models/              # User, Product, Category, Cart, Order, Wishlist, Review, Newsletter
│   ├── routes/              # Modular REST endpoints
│   ├── scripts/seed.js      # Idempotent catalog, user, review & order seed script
│   ├── utils/               # Pricing engine, JWT cookies, slugs, Zod schemas, AppError
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/images/       # Verified local editorial & product photography
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/       # AdminLayout sidebar shell
│   │   │   ├── cart/        # CartItem
│   │   │   ├── common/      # Buttons, Logo, PriceDisplay, RatingStars, QuantitySelector, StatusBadge, Modal, etc.
│   │   │   ├── layout/      # NavigationBar, SearchBar, MobileBottomNav, Footer, StoreLayout
│   │   │   └── products/    # ProductCard, ProductGrid, CategoryCard
│   │   ├── context/         # AuthContext, CartContext, WishlistContext
│   │   ├── pages/           # Home, Shop, Categories, ProductDetails, Cart, Checkout, OrderSuccess, MyOrders, Wishlist, Login, Register, NotFound
│   │   │   └── admin/       # AdminDashboard, AdminProducts, AdminCategories, AdminOrders, AdminUsers
│   │   ├── services/api.js
│   │   ├── utils/           # constants.js, formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Database Schema Overview

- **User:** `name`, `email` (unique), `password` (bcrypt hash, `select: false`), `role` (`customer` | `admin`), `phone`, `addresses[]`, timestamps.
- **Category:** `name` (unique), `slug` (unique), `description`, `image`, `isActive`, timestamps.
- **Product:** `name`, `slug` (unique), `shortDescription`, `description`, `price`, `originalPrice`, `images[]`, `category` (ref Category), `brand`, `stock`, `rating`, `reviewCount`, `featured`, `isNewArrival`, `isActive`, `soldCount`, `specifications[]`, `tags[]`, timestamps + text/filter indexes.
- **Cart:** `userId` (unique ref User), `items[{ productId, quantity }]`, timestamps.
- **Order:** `orderNumber` (unique), `userId`, `idempotencyKey` (unique sparse), `customerInfo`, `items[]` (snapshot prices), `shippingAddress`, `promoCode`, `subtotal`, `shippingFee`, `discount`, `totalAmount`, `paymentMethod` (`COD` | `DEMO_CARD`), `paymentStatus`, `orderStatus`, `statusHistory[]`, `estimatedDelivery`, timestamps.
- **Wishlist:** `userId` (unique ref User), `products[]` (ref Product), timestamps.
- **Review:** `userId`, `productId` (compound unique), `rating`, `title`, `comment`, `verifiedPurchase`, timestamps.
- **Newsletter:** `email` (unique), `subscribedAt`.

---

## REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Create a customer account (always assigns `customer` role).
- `POST /api/auth/login` — Authenticate and set HTTP-only JWT cookie.
- `POST /api/auth/logout` — Clear auth cookie.
- `GET /api/auth/me` — Return current authenticated user.
- `PUT /api/auth/me` — Update profile details and addresses.

### Products & Categories
- `GET /api/products` — Filtered, sorted, paginated catalog (`search`, `category`, `minPrice`, `maxPrice`, `rating`, `inStock`, `discount`, `featured`, `newArrival`, `sort`, `page`, `limit`).
- `GET /api/products/suggestions?q=` — Autocomplete suggestions for products and categories.
- `GET /api/products/:id` — Product detail by ID or slug + related products.
- `POST /api/products` *(Admin)* — Create product.
- `PUT /api/products/:id` *(Admin)* — Update product / stock.
- `DELETE /api/products/:id` *(Admin)* — Delete product.
- `GET /api/categories` — List categories with live product counts.
- `POST/PUT/DELETE /api/categories` *(Admin)* — Manage categories.

### Cart, Wishlist & Reviews
- `GET /api/cart`, `POST /api/cart`, `POST /api/cart/sync`, `PUT /api/cart/:productId`, `DELETE /api/cart/:productId`, `DELETE /api/cart`
- `GET /api/wishlist`, `POST /api/wishlist/:productId`, `DELETE /api/wishlist/:productId`
- `GET /api/reviews/:productId`, `POST /api/reviews/:productId`

### Orders & Newsletter
- `POST /api/orders/validate-promo` — Server-side promo validation (`WELCOME10`, `SAVE15`).
- `POST /api/orders` — Create order with authoritative server pricing, idempotency guard, and atomic stock decrement.
- `GET /api/orders/my-orders` — Authenticated user's order history.
- `GET /api/orders/:id` — Order detail (owner or admin only).
- `PATCH /api/orders/:id/cancel` — Cancel eligible order and restore stock.
- `POST /api/newsletter` — Subscribe email.

### Admin (`/api/admin` — Admin role only)
- `GET /api/admin/dashboard` — KPIs, monthly revenue series, category breakdown, recent orders, low stock.
- `GET /api/admin/products` — Full product management list.
- `GET /api/admin/orders` — All orders with filtering and search.
- `PATCH /api/admin/orders/:id/status` — Transition fulfillment status (restores stock on cancel).
- `GET /api/admin/users` — Customer list with lifetime stats.
- `GET /api/admin/users/:id/orders` — Specific customer's order history.

---

## Setup & Installation

### 1. Environment Variables
Copy `backend/.env.example` to `backend/.env` and update values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=replace_with_a_strong_64_char_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SEED_ADMIN_NAME=ShopEase Admin
SEED_ADMIN_EMAIL=admin@shopease.com
SEED_ADMIN_PASSWORD=ChangeMeAdmin!2026
SEED_CUSTOMER_NAME=Aanya Sharma
SEED_CUSTOMER_EMAIL=customer@shopease.com
SEED_CUSTOMER_PASSWORD=CustomerDemo!2026
```

To use **MongoDB Atlas**, replace `MONGODB_URI` with your Atlas connection string (`mongodb+srv://...`).

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Seed Sample Data
Make sure MongoDB is running (local or Atlas), then run:
```bash
cd backend
npm run seed
```
To reset and re-seed from scratch:
```bash
npm run seed:reset
```
The seed script reads admin and demo customer credentials exclusively from `backend/.env` (never exposed in frontend code) and inserts 6 categories, 24 products, customer reviews, and sample orders for realistic admin charts.

### 4. Run Backend & Frontend
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

### 5. Build & Lint
```bash
cd frontend
npm run lint
npm run build
```

---

## Promo Codes (Server-Verified)
- `WELCOME10` — 10% off orders (up to $50 discount).
- `SAVE15` — 15% off orders with subtotal ≥ $150 (up to $75 discount).

---

## Security Highlights
- Password hashing with `bcryptjs` (salt rounds: 12).
- HTTP-only, `SameSite` JWT authentication cookies (`secure` in production).
- Public signup hardcoded to `customer` role; admin routes enforced by `protect` + `authorize('admin')`.
- Client-submitted totals/prices are completely ignored during order creation.
- Atomic conditional stock updates (`stock: { $gte: quantity }`) with rollback compensation to prevent overselling.
- Idempotency keys on `POST /api/orders` to eliminate duplicate orders from repeated clicks.
- NoSQL operator sanitization middleware (`$` and `.` stripping), Helmet security headers, CORS allowlist, and rate limiting on `/api` and `/api/auth`.

---

## Screenshots
Capture screenshots after running locally with MongoDB:
- Home Page (Hero, Categories, Featured, New Arrivals)
- Shop Catalog with Filters & Sorting
- Product Details with Reviews & Specifications
- Shopping Cart & Checkout Flow
- My Orders & Admin Dashboard Analytics

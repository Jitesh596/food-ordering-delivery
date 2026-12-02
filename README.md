# Foodie — Food Ordering & Delivery System

**Foodie** (*Good Food. Great Mood. Delivered.*) is a **full-stack food ordering and delivery** capstone project built with **React 18, Vite, Express.js, Socket.IO, and MongoDB**. Customers discover 22+ neighbourhood restaurants, browse 115+ freshly prepared dishes across 19 food categories, build a cart with customizations & promo coupons, place orders, and track delivery progress in real time across 7 status stages. Restaurant owners process kitchen orders and view sales analytics, delivery partners manage assigned runs and earnings, and administrators oversee the entire platform from a single dashboard.

> **Monorepo structure** — one `npm install`, one `npm run dev`. The Vite dev-server proxies `/api` to the Express backend, so both run with a single command via `concurrently`.

---

## Contents

- [A. Problem Statement](#a-problem-statement)
- [B. Solution & Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors / User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Security and Validation](#security-and-validation)
- [Testing Checklist](#testing-checklist)
- [Limitations and Future Scope](#limitations-and-future-scope)

---

## A. Problem Statement

Ordering food from local restaurants often involves scattered sources, phone calls, manual address sharing and constant follow-ups for order status. Small restaurants may also lack a simple digital workflow for receiving orders and coordinating delivery.

**QuickBite** provides a single web application for:

- **Customers** who want to discover restaurants, search and filter by cuisine, save favourites, place orders, track delivery progress and leave reviews.
- **Restaurant teams** who need to publish a menu, manage item availability, process incoming orders and update kitchen status.
- **Delivery partners** who need to view pickup locations, see assigned deliveries and update delivery progress.
- **Administrators** who need platform-wide metrics, user management, role control, restaurant oversight and delivery dispatch.

The application demonstrates a complete digital food-ordering workflow — from restaurant discovery through checkout, real-time status tracking, delivery completion and customer feedback.

---

## B. Solution & Technology Stack

### Main Features

| Module | Implemented functionality |
|---|---|
| Authentication & Profile | Customer registration, login, JWT access & refresh token auth, profile editing, saved addresses, password hashing |
| Restaurant discovery | Browse, search by name/cuisine/description, category strip, offers & promo deals, filter by cuisine, sort (fastest/cheapest/top-rated), save favourites |
| Menu | Category-grouped menu, veg-only filter, real-time availability toggle, inline cart controls |
| Cart & checkout | Add/remove items, quantity controls, saved delivery addresses, promo coupon codes, cooking & delivery instructions, dual payment options (cash & simulated online) |
| Orders | Place orders, view personal order history, cancel pre-confirmed orders, status timeline with expandable history |
| Real-time updates | Socket.IO + Node.js EventEmitter broadcast live order creation, status transitions, and delivery assignments |
| Image uploads | Multer file upload endpoints for restaurant banners and dish photos |
| Notifications & Support | In-app notification bell with read tracking and customer support ticket system |
| Delivery assignment | Admin assigns available delivery partners to orders |
| Order tracking | 6-step visual progress tracker, status history with timestamps and notes |
| Reviews | Customers review delivered orders once; reviews appear on restaurant pages with aggregated ratings |
| Restaurant dashboard | Tabbed workspace: incoming orders with status filter, menu CRUD manager, restaurant settings editor, multi-restaurant support |
| Delivery dashboard | Active deliveries with pickup location, completed-history tab, one-click status updates |
| Admin dashboard | Platform metrics (users/restaurants/orders/revenue), status breakdown bars, 30-day daily analytics, order dispatch, restaurant CRUD, user directory with inline role management, staff account creation |
| Routing | Client-side routing with React Router; role-based protected routes |

### Technology Stack

| Technology | Use in this project |
|---|---|
| **React 18** | Component-based UI with hooks, context API and state-driven rendering |
| **React Router v6** | Client-side page routing with protected routes and URL parameters |
| **Vite** | Dev server with HMR, API proxy and production build |
| **JavaScript (ES modules)** | Shared module format across frontend and backend |
| **Node.js** | Backend JavaScript runtime |
| **Express.js** | REST API routing, middleware pipeline and static file serving |
| **MongoDB** | Persistent document database |
| **Mongoose** | Schemas, refs, validation, indexes, text search, aggregation pipelines |
| **JWT (`jsonwebtoken`)** | Stateless access & refresh tokens for authentication |
| **Socket.IO & EventEmitter** | Real-time order status updates and notifications across customer, restaurant, delivery & admin |
| **Multer** | Multipart image upload handling for restaurant banners and menu items |
| **bcryptjs** | Password hashing and comparison |
| **Helmet** | HTTP security headers |
| **CORS** | Controlled cross-origin access |
| **express-rate-limit** | Rate limiting on auth endpoints |
| **morgan** | HTTP request logging |
| **concurrently** | Runs API + Vite dev server in one terminal |
| **mongodb-memory-server** | Embedded MongoDB for zero-config dev and integration tests |
| **Lucide React** | Interface icons |

### How the Technologies Work Together

1. The React SPA sends HTTP requests to the Express REST API (proxied through Vite in development).
2. Express routes validate the request, call controller functions that use Mongoose models.
3. Mongoose reads from / writes to MongoDB collections.
4. Login returns a signed JWT. The frontend stores it in `localStorage` and sends it via `Authorization: Bearer <token>` on every protected request.
5. `protect` middleware verifies the token, `allowRoles` middleware checks the actor's role.
6. The API sends JSON responses; React updates the UI accordingly.
7. In production, `vite build` outputs static files served by Express alongside the API.

---

## C. How to Run the Application

### Prerequisites

- **Node.js 18+** (Node.js 20 LTS recommended) — includes npm
- **Git** (to clone the repository)
- **MongoDB** (optional — the app auto-starts an embedded MongoDB if none is found locally)

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd food-ordering-delivery
```

### 2. Install all dependencies (one command)

```bash
npm install
```

This installs both backend (Express, Mongoose, JWT, etc.) and frontend (React, Vite, React Router, etc.) dependencies into a single `node_modules` at the project root.

### 3. Configure environment variables

Copy `.env.example` to `.env` and update values:

```bash
# Linux / macOS
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Default `.env` contents:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/quickbite
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
USE_MEMORY_DB=false
```

> **No MongoDB installed?** The app automatically detects that the local MongoDB is unavailable and starts an embedded in-memory MongoDB instance for development. No extra setup needed — just run `npm run dev`.

For **MongoDB Atlas**, replace `MONGODB_URI` with the Atlas connection URI.

### 4. Start the application (one command)

```bash
npm run dev
```

This concurrently starts:
- **Express API** on `http://localhost:5000` (via nodemon with auto-reload)
- **Vite dev server** on `http://localhost:5173` (with HMR and API proxy)

Open **http://localhost:5173** in your browser.

### 5. Seed demo data (optional)

The application **auto-seeds** demo data on first start if the database is empty. To manually re-seed:

```bash
npm run seed
```

### Demo Accounts

All demo accounts use password: **`Password123!`**

| Role | Email | Description |
|---|---|---|
| Admin | `admin@foodie.dev` | Full platform access — metrics, dispatch, user/restaurant/coupon management, review moderation |
| Customer | `customer@foodie.dev` | Browse 22+ restaurants, filter/sort, customize dishes, order, track, review |
| Restaurant Owner | `restaurant@foodie.dev` | Manage owned restaurants, menu CRUD, incoming orders, sales analytics |
| Delivery Partner | `delivery@foodie.dev` | View & accept assigned runs, update pickup/delivery status, track earnings |

*(Legacy `@quickbite.dev` demo accounts are also seeded for backward compatibility with automated test suites.)*

### 6. Run tests

```bash
npm test
```

This runs the Node.js test runner against `server/tests/api.test.js`, which spins up an in-memory MongoDB, seeds data, and verifies the complete API lifecycle (registration, login, ordering, status updates, delivery, reviews, admin dashboard).

### 7. Production build

```bash
npm run build
npm start
```

`npm run build` creates optimised static files in `dist/`. `npm start` runs the Express server which serves the API and the built frontend on a single port.

### Application URLs

| URL | Purpose |
|---|---|
| `http://localhost:5173` | Frontend (Vite dev server) |
| `http://localhost:5000/api/health` | API health check |
| `http://localhost:5000` | Production (after `npm run build && npm start`) |

---

## D. Actors / User Roles

| Actor | Responsibilities | Permissions |
|---|---|---|
| **Customer** | Discover restaurants, maintain a basket, order meals, track deliveries, provide feedback | Register/login, browse/search/filter restaurants, save favourites, edit profile, create orders, cancel pre-confirmed orders, view own orders, track order status, review delivered orders |
| **Restaurant Manager** | Maintain restaurant(s), manage menu, process kitchen orders | View orders for owned restaurants, add/update/delete menu items, toggle item availability, edit restaurant details (name, cuisine, delivery fee, open/closed), update order status (confirmed → preparing → ready for pickup → cancelled) |
| **Delivery Partner** | Complete assigned deliveries | View assigned active deliveries with pickup locations, view delivery history, update status (picked up → delivered) |
| **Admin** | Operate and monitor the entire platform | View dashboard metrics and analytics, view/manage all users and roles, create staff accounts, create/edit/delete restaurants, assign delivery partners to orders, update any order status, view all platform orders |

Authorization is enforced by backend middleware (`protect` + `allowRoles`) and ownership checks. Frontend navigation is not treated as a security boundary.

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`

**Common response format:** Successful responses contain `success: true`, a `message` where appropriate, and a `data` value. Errors contain `success: false` and a `message`.

**Authentication header for protected endpoints:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

---

### Public APIs (no login required)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| POST | `/auth/register` | Register a customer account |
| POST | `/auth/login` | Sign in and receive a JWT |
| POST | `/auth/forgot-password` | Generate a 15-minute password reset code |
| POST | `/auth/reset-password` | Reset password using email and reset code |
| GET | `/restaurants/categories` | List all active food categories (19 categories) |
| GET | `/restaurants` | List restaurants; supports `search`, `cuisine`, `category`, `city`, `pureVeg`, `nonVeg`, `minRating`, `maxDeliveryMinutes`, `hasOffers`, `openNow`, `sort`, `page`, `limit` |
| GET | `/restaurants/:id` | Restaurant details with menu, reviews and aggregated rating |
| GET | `/restaurants/:id/menu` | Restaurant details and complete menu items |
| GET | `/menu` | List menu items; supports `restaurantId`, `category`, `vegetarian`, `bestseller`, `search`, `sort`, `limit`, `available` |
| GET | `/reviews/restaurant/:restaurantId` | List restaurant reviews |

#### Example: Customer Registration

`POST /api/auth/register`

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "password": "StrongPass123",
  "defaultAddress": "House 15, Sector 14, Gurugram"
}
```

Response (`201 Created`):

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "_id": "USER_ID",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "role": "customer",
      "favorites": []
    },
    "token": "JWT_TOKEN"
  }
}
```

#### Example: Login

`POST /api/auth/login`

```json
{ "email": "customer@quickbite.dev", "password": "Password123!" }
```

Response (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "_id": "USER_ID", "name": "Demo Customer", "role": "customer" },
    "token": "JWT_TOKEN"
  }
}
```

---

### Actor: Customer

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/auth/me` | Get signed-in user's profile | JWT; any user |
| PUT | `/auth/profile` | Update name, phone, default address | JWT; any user |
| POST | `/auth/refresh` | Exchange refresh token for a new access token | Refresh Token |
| POST | `/auth/logout` | Revoke refresh token and log out | JWT; any user |
| POST | `/auth/favorites/:restaurantId` | Toggle restaurant favourite | JWT; any user |
| POST | `/auth/wishlist/:itemId` | Toggle dish in customer wishlist | JWT; any user |
| GET | `/addresses` | List saved delivery addresses | JWT; any user |
| POST | `/addresses` | Save a new delivery address | JWT; any user |
| DELETE | `/addresses/:id` | Delete a saved delivery address | JWT; any user |
| GET | `/restaurants` | Search and browse restaurants | Public |
| GET | `/restaurants/:id` | View restaurant, menu and reviews | Public |
| GET | `/menu?restaurantId=:id` | Browse menu items | Public |
| GET | `/coupons` | List active promo coupons | Public |
| POST | `/coupons/validate` | Validate a coupon code and calculate discount | JWT; any user |
| GET | `/cart` | Get persisted user cart | JWT; any user |
| PUT | `/cart` | Sync cart items and coupon code | JWT; any user |
| DELETE | `/cart` | Clear persisted cart | JWT; any user |
| POST | `/orders` | Place an order (supports `couponCode` & instructions) | JWT; customer |
| GET | `/orders/my` | View own orders (with review status) | JWT; customer |
| GET | `/orders/:id` | View/track a specific order | JWT; order owner |
| PATCH | `/orders/:id/cancel` | Cancel a newly placed order | JWT; customer |
| POST | `/reviews` | Review a delivered order | JWT; customer |
| GET | `/notifications` | List in-app notifications | JWT; any user |
| PATCH | `/notifications/read-all` | Mark all notifications as read | JWT; any user |
| GET | `/support/my` | List own support tickets | JWT; any user |
| POST | `/support` | Submit a new support ticket | JWT; any user |

#### Example: Place an Order

`POST /api/orders`

```json
{
  "restaurantId": "RESTAURANT_OBJECT_ID",
  "items": [
    { "menuItemId": "MENU_ITEM_OBJECT_ID", "quantity": 2 },
    { "menuItemId": "ANOTHER_MENU_ITEM_ID", "quantity": 1 }
  ],
  "deliveryAddress": "House 21, Model Town, Rewari, Haryana 123401",
  "phone": "9876543210",
  "paymentMethod": "cash"
}
```

`paymentMethod` accepts `cash` or `mock_online`. The server calculates totals from current menu prices.

Response (`201 Created`):

```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": {
    "_id": "ORDER_OBJECT_ID",
    "orderNumber": "QB-12345678-456",
    "status": "placed",
    "subtotal": 477,
    "deliveryFee": 29,
    "total": 506,
    "paymentMethod": "cash",
    "paymentStatus": "pending"
  }
}
```

#### Example: Review a Delivered Order

`POST /api/reviews`

```json
{ "orderId": "ORDER_OBJECT_ID", "rating": 5, "comment": "Fresh food and quick delivery!" }
```

The order must belong to the logged-in customer and have `status: "delivered"`. A unique index prevents duplicate reviews.

---

### Actor: Restaurant Manager

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/restaurants/mine` | List owned restaurants | JWT; restaurant/admin |
| POST | `/restaurants` | Create a restaurant | JWT; restaurant/admin |
| PUT | `/restaurants/:id` | Update restaurant details | JWT; owner/admin |
| POST | `/menu` | Add a menu item | JWT; owner/admin |
| PUT | `/menu/:id` | Update menu item or availability | JWT; owner/admin |
| DELETE | `/menu/:id` | Delete a menu item | JWT; owner/admin |
| GET | `/orders/restaurant` | View orders for owned restaurants | JWT; restaurant/admin |
| GET | `/orders/restaurant/analytics` | Sales summary, revenue, avg rating & top dishes | JWT; restaurant/admin |
| GET | `/orders/:id` | View a permitted order | JWT; owning restaurant/admin |
| PATCH | `/orders/:id/status` | Update kitchen status | JWT; owning restaurant/admin |
| POST | `/upload` | Upload restaurant banner or dish image (Multer) | JWT; any authenticated user |

#### Example: Add a Menu Item

`POST /api/menu`

```json
{
  "restaurant": "RESTAURANT_OBJECT_ID",
  "name": "Paneer Tikka Wrap",
  "description": "Smoky paneer with mint chutney.",
  "category": "Wraps",
  "price": 189,
  "isVegetarian": true,
  "isAvailable": true
}
```

#### Example: Update Order Status

`PATCH /api/orders/ORDER_OBJECT_ID/status`

```json
{ "status": "preparing", "note": "Kitchen has started preparing." }
```

Restaurant managers can set: `confirmed`, `preparing`, `ready_for_pickup`, `cancelled`.

---

### Actor: Delivery Partner

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/orders/delivery` | View assigned deliveries; `?scope=active\|history\|all` | JWT; delivery/admin |
| GET | `/orders/delivery/earnings` | Aggregated completed runs, active runs & earnings | JWT; delivery/admin |
| PATCH | `/orders/:id/accept-delivery` | Accept an assigned delivery task | JWT; delivery |
| GET | `/orders/:id` | View an assigned order | JWT; assigned partner/admin |
| PATCH | `/orders/:id/status` | Mark delivery progress (`picked_up`, `out_for_delivery`, `delivered`) | JWT; assigned partner/admin |
| PATCH | `/auth/online` | Toggle delivery partner online/offline status | JWT; delivery |

#### Example: Update Delivery Progress

`PATCH /api/orders/ORDER_OBJECT_ID/status`

```json
{ "status": "picked_up", "note": "Order collected from the restaurant." }
```

Delivery partners can set: `picked_up`, `delivered`.

---

### Actor: Admin

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/admin/dashboard` | Platform totals, revenue, order status breakdown, recent orders | JWT; admin |
| GET | `/admin/analytics/daily-orders` | Daily order count and sales for the last 30 days | JWT; admin |
| GET | `/admin/users` | List users; supports `?role=` and `?search=` | JWT; admin |
| POST | `/admin/users` | Create a staff account (restaurant/delivery/admin) | JWT; admin |
| PATCH | `/admin/users/:id/role` | Change a user's role | JWT; admin |
| PATCH | `/admin/users/:id/status` | Activate or deactivate a user account | JWT; admin |
| PATCH | `/restaurants/:id/approval` | Approve, reject, or suspend a restaurant | JWT; admin |
| GET | `/admin/reviews` | List customer reviews for moderation | JWT; admin |
| DELETE | `/admin/reviews/:id` | Remove an inappropriate review | JWT; admin |
| POST / DELETE | `/admin/categories` / `/:id` | Create or delete food categories | JWT; admin |
| GET / POST / PUT / DELETE | `/coupons/all`, `/coupons/*` | Manage promo coupons | JWT; admin |
| GET / PATCH | `/support`, `/support/:id` | View and resolve customer support tickets | JWT; admin |
| GET | `/admin/delivery-partners` | List delivery-partner accounts for assignment | JWT; admin |
| PATCH | `/orders/:id/assign` | Assign a delivery partner to an order | JWT; admin |
| GET | `/orders/restaurant` | View all platform orders | JWT; admin |
| PATCH | `/orders/:id/status` | Update any order status | JWT; admin |
| POST/PUT/DELETE | `/restaurants/*`, `/menu/*` | Full restaurant and menu management | JWT; admin |

#### Example: Create a Delivery Partner

`POST /api/admin/users`

```json
{
  "name": "Riya Delivery",
  "email": "riya.delivery@example.com",
  "password": "DeliveryPass123",
  "phone": "9876500011",
  "role": "delivery"
}
```

#### Example: Assign a Delivery Partner

`PATCH /api/orders/ORDER_OBJECT_ID/assign`

```json
{ "deliveryPartnerId": "DELIVERY_USER_OBJECT_ID" }
```

#### Example: Dashboard Response

`GET /api/admin/dashboard`

```json
{
  "success": true,
  "data": {
    "users": 7,
    "restaurants": 4,
    "menuItems": 14,
    "orders": 15,
    "revenue": 5680,
    "orderStatuses": [
      { "_id": "delivered", "count": 8 },
      { "_id": "preparing", "count": 3 }
    ],
    "recentOrders": []
  }
}
```

---

### Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Resource created |
| 400 | Invalid input, validation failure or invalid order state |
| 401 | Missing, invalid or expired JWT; or wrong credentials |
| 403 | Authenticated user lacks required role or ownership |
| 404 | Resource or route not found |
| 409 | Duplicate value (email, review) |
| 500 | Unexpected server error |

---

## Database Design

MongoDB database: **`quickbite`**

| Collection | Important Fields | Relationships / Purpose |
|---|---|---|
| `users` | `name`, `email`, `phone`, `defaultAddress`, `password`, `role`, `favorites` | All actors: customer, restaurant, delivery, admin; favourites reference restaurants |
| `restaurants` | `name`, `cuisine`, `address`, `deliveryFee`, `deliveryMinutes`, `isOpen`, `owner` | `owner` references a User with restaurant role |
| `menuitems` | `restaurant`, `name`, `category`, `price`, `isAvailable`, `isVegetarian`, `imageUrl` | Each item references a restaurant |
| `orders` | `orderNumber`, `customer`, `restaurant`, `items[]`, `total`, `status`, `statusHistory[]`, `assignedDeliveryPartner` | References customer, restaurant and optional delivery partner; items preserve purchased name and price |
| `reviews` | `restaurant`, `customer`, `order`, `rating`, `comment` | Each review references one delivered order; unique index on `order` |

### Relationships

- One restaurant manager can own multiple restaurants
- One restaurant has multiple menu items
- One customer can place multiple orders
- Each order belongs to one restaurant and one customer
- An order can be assigned to one delivery partner
- A delivered order can have at most one review
- A customer can favourite multiple restaurants

### MongoDB / Mongoose Concepts Demonstrated

- Schemas and models for all five collections
- Required fields, enums, min/max, trim and custom array validation
- ObjectId references and `populate()` for related documents
- Unique indexes (email, order number, one-review-per-order)
- Compound indexes for performance (restaurant + createdAt, customer + createdAt)
- Text index on restaurant name, cuisine and description
- Full CRUD operations across all collections
- Aggregation pipelines: `$match`, `$group`, `$sum`, `$avg`, `$dateToString`, `$sort` for dashboard stats, revenue calculation, daily analytics and rating averages
- Pre-save hooks (password hashing)
- Instance methods (password comparison, custom `toJSON`)

---

## Project Structure

```text
food-ordering-delivery/
├── .env.example                    # Environment variable template
├── .gitignore
├── index.html                      # Vite HTML entry point
├── package.json                    # Unified dependencies & scripts
├── vite.config.js                  # Vite config with API proxy
├── docker-compose.yml              # Optional MongoDB via Docker
├── README.md
│
├── server/                         # Express.js backend
│   ├── index.js                    # Server entry point
│   ├── app.js                      # Express app configuration
│   ├── config/
│   │   └── db.js                   # MongoDB connection (with embedded fallback)
│   ├── controllers/
│   │   ├── adminController.js      # Admin dashboard, users, analytics
│   │   ├── authController.js       # Register, login, profile, favourites
│   │   ├── menuController.js       # Menu CRUD with ownership checks
│   │   ├── orderController.js      # Order lifecycle, assignment, status
│   │   ├── restaurantController.js # Restaurant CRUD with ratings
│   │   └── reviewController.js     # Review creation and listing
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification & role-based access
│   │   └── errorHandler.js         # Global error handling
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── restaurantRoutes.js
│   │   └── reviewRoutes.js
│   ├── scripts/
│   │   └── seed.js                 # Manual database seeding script
│   ├── tests/
│   │   └── api.test.js             # Integration tests (Node test runner)
│   └── utils/
│       ├── asyncHandler.js         # Async error wrapper
│       ├── seedData.js             # Seed data factory
│       └── token.js                # JWT signing utility
│
└── src/                            # React frontend
    ├── main.jsx                    # App bootstrap with Router & Context
    ├── App.jsx                     # Route definitions & layout
    ├── styles.css                  # Complete application styles
    ├── services/
    │   └── api.js                  # Fetch wrapper, currency formatter
    ├── context/
    │   └── AppContext.jsx          # Global state: auth, cart, notifications
    ├── components/
    │   ├── AuthModal.jsx           # Login/register modal with demo quick-fill
    │   ├── Footer.jsx
    │   ├── Header.jsx              # Navigation with role-aware links
    │   ├── ImageWithFallback.jsx
    │   ├── Notice.jsx              # Toast notifications
    │   ├── OrderCard.jsx           # Reusable order display with tracker
    │   ├── RestaurantCard.jsx      # Restaurant listing card
    │   └── ReviewModal.jsx         # Star-rating review form
    └── pages/
        ├── HomePage.jsx            # Restaurant discovery with filters
        ├── RestaurantDetailPage.jsx # Menu browsing & cart controls
        ├── CartPage.jsx            # Checkout with delivery details
        ├── OrdersPage.jsx          # Customer order history
        ├── ProfilePage.jsx         # Profile editor & account summary
        ├── DashboardPage.jsx       # Role-based dashboard router
        ├── AdminDashboard.jsx      # Admin workspace (4 tabs)
        ├── RestaurantDashboard.jsx # Restaurant workspace (3 tabs)
        └── DeliveryDashboard.jsx   # Delivery workspace (2 tabs)
```

---

## Security and Validation

- Passwords are hashed with bcryptjs (12 salt rounds) before storage; the password field is excluded from normal queries and JSON output
- Public registration always creates a customer role; users cannot self-assign admin, restaurant or delivery permissions
- JWT is required for protected routes; role and ownership checks are performed server-side
- Restaurant ownership and assigned-delivery-partner checks protect sensitive operations
- Order prices and totals are calculated on the backend using current menu item prices — the browser cannot inject a custom total
- Mongoose validation and route-level checks reject missing or invalid input
- Helmet sets security headers, authentication endpoints are rate-limited, JSON bodies are limited to 1 MB
- Duplicate email, duplicate review and invalid ObjectId cases return appropriate error codes

---

## Testing Checklist

1. Run `npm run dev` — both API and frontend should start
2. Open `http://localhost:5173` and browse demo restaurants
3. **Customer flow:** Log in as `customer@quickbite.dev`, open a restaurant, add items to cart, place an order (try both cash and online payment)
4. **Restaurant flow:** Log in as `restaurant@quickbite.dev`, open the Kitchen Dashboard → update order through confirmed → preparing → ready for pickup
5. **Admin dispatch:** Log in as `admin@quickbite.dev`, go to Dashboard → Orders tab → assign a delivery partner to the ready order
6. **Delivery flow:** Log in as `delivery@quickbite.dev`, open Delivery Queue → mark order as picked up → delivered
7. **Review:** Log back in as the customer → go to My Orders → leave a review on the delivered order
8. **Admin metrics:** Log in as admin → check dashboard stats, status bars, daily analytics, user directory, restaurant management
9. **Profile:** Any logged-in user → edit profile details → verify changes persist
10. **Security:** Try accessing `/api/admin/dashboard` without a token (should return 401) or with a customer token (should return 403)
11. **Automated tests:** Run `npm test` — all integration tests should pass

---

## Limitations and Future Scope

This project is an academic capstone demonstration and should be extended before production use:

- The online payment option is simulated (marks a mock transaction as paid) and does not connect to a real payment gateway
- Order tracking uses backend status updates, not live GPS or push notifications
- Images use external Unsplash URLs; a production version would use cloud storage uploads
- No email/SMS notifications
- No real-time WebSocket updates (uses manual refresh)

Possible extensions: Razorpay/Stripe integration, image uploads to AWS S3 or Cloudinary, email notifications via Nodemailer, WebSocket-based live tracking, restaurant opening hours, inventory reservation, automated CI/CD pipeline and deployment to a cloud platform.

---

**Capstone reminder:** Update the GitHub repository URL above with your actual repo link. Verify all features by running through the testing checklist before submission.

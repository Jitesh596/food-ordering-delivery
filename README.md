# Foodie — Food Ordering & Delivery System

**Foodie** (*Good Food. Great Mood. Delivered.*) is a full-stack food ordering and delivery web application built with **React 18, Vite, Express.js, Socket.IO, and MongoDB**.

---

## A. Problem Statement

Local food ordering often relies on fragmented phone calls, manual address sharing, and zero visibility into order progress. Small restaurants also lack an affordable digital workflow to manage menus and kitchen queues.

**Foodie** solves this by connecting four actors in one platform:
- **Customers:** Discover 22+ restaurants, filter by cuisine/rating/diet, customize dishes, apply coupons, and track deliveries live.
- **Restaurant Owners:** Manage menus, toggle availability, process kitchen orders, and view sales analytics.
- **Delivery Partners:** Accept assigned runs, update pickup/delivery status, and track earnings.
- **Administrators:** Oversee users, approve restaurants, dispatch couriers, manage coupons, and moderate reviews/tickets.

---

## B. Solution & Technology Stack

| Layer | Technologies & Usage |
|---|---|
| **Frontend** | React 18, React Router v6, Vite, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express.js, Socket.IO, Node `EventEmitter`, Multer, Helmet, CORS, `express-rate-limit`, Morgan |
| **Database** | MongoDB & Mongoose ODM (schemas, refs, text/compound indexes, aggregation pipelines) |
| **Auth & Security** | JWT (access + refresh tokens), `bcryptjs` password hashing, RBAC (`protect`, `allowRoles`), server-side price/GST calculation |
| **Testing & Dev** | `node --test`, `mongodb-memory-server`, `concurrently`, `nodemon` |

---

## C. How to Run the Application

### Prerequisites
- **Node.js 18+** (includes `npm`)
- **Git**
- **MongoDB** (optional — falls back automatically to embedded `mongodb-memory-server` if local MongoDB is not running)

### Setup & Run
```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd food-ordering-delivery
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev                 # Starts Express API (:5000) + Vite Web (:5173)
```

Optional commands:
- `npm run seed` — Manually seed 22 restaurants, 115+ dishes, 19 categories, coupons, and demo accounts (auto-seeds on first run).
- `npm test` — Run backend API integration tests.
- `npm run build && npm start` — Build frontend into `dist/` and serve via Express.

### Application URLs
- **Frontend:** `http://localhost:5173`
- **API Base URL:** `http://localhost:5000/api`
- **Health Check:** `http://localhost:5000/api/health`

### Demo Login Credentials
Password for all demo accounts: **`Password123!`**

| Role | Email |
|---|---|
| Admin | `admin@foodie.dev` |
| Customer | `customer@foodie.dev` |
| Restaurant Owner | `restaurant@foodie.dev` |
| Delivery Partner | `delivery@foodie.dev` |

---

## D. Actors / User Roles

| Actor | Responsibilities & Permissions |
|---|---|
| **Customer** | Browse/search/filter restaurants, manage cart & addresses, place orders, cancel pre-confirmed orders, track 7-step status, submit reviews & support tickets |
| **Restaurant Owner** | Manage owned restaurants, CRUD menu items, toggle availability, update order status (`confirmed` → `preparing` → `ready_for_pickup`), view sales analytics |
| **Delivery Partner** | Toggle online/offline status, accept assigned orders, update delivery status (`picked_up` → `out_for_delivery` → `delivered`), view earnings |
| **Admin** | View platform metrics & 30-day analytics, manage users/roles, approve/reject restaurants, assign delivery partners, manage coupons, moderate reviews & tickets |

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`  
**Auth Header:** `Authorization: Bearer <JWT_TOKEN>`

### 1. Public Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | API health check |
| `POST` | `/auth/register` | Register a customer account |
| `POST` | `/auth/login` | Login and receive access + refresh JWTs |
| `POST` | `/auth/refresh` | Renew access token using refresh token |
| `POST` | `/auth/forgot-password` | Generate 15-min password reset code |
| `POST` | `/auth/reset-password` | Reset password with reset code |
| `GET` | `/restaurants/categories` | List all 19 food categories |
| `GET` | `/restaurants` | Search, filter (`pureVeg`, `minRating`, `maxDeliveryMinutes`, `hasOffers`, `openNow`, `category`, `city`), sort & paginate |
| `GET` | `/restaurants/:id` | Restaurant details, menu, reviews & avg rating |
| `GET` | `/restaurants/:id/menu` | Restaurant and its full menu |
| `GET` | `/menu` | List/search dishes (`restaurantId`, `category`, `vegetarian`, `bestseller`, `search`, `sort`) |
| `GET` | `/coupons` | List active promo coupons |
| `GET` | `/reviews/restaurant/:restaurantId` | List reviews for a restaurant |

### 2. Customer Endpoints (`JWT` + `customer` / authenticated)
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` / `PUT` | `/auth/me`, `/auth/profile` | View or update profile |
| `PUT` / `POST` | `/auth/change-password`, `/auth/logout` | Change password or revoke refresh token |
| `POST` | `/auth/favorites/:restaurantId`, `/auth/wishlist/:itemId` | Toggle favourite restaurant or wishlist dish |
| `GET` / `POST` / `PUT` / `DELETE` | `/addresses`, `/addresses/:id` | Manage saved delivery addresses |
| `GET` / `PUT` / `DELETE` | `/cart` | Sync or clear persisted cart |
| `POST` | `/coupons/validate` | Validate promo code & calculate discount |
| `POST` | `/orders` | Place order (server calculates subtotal, 5% GST, fee & discount) |
| `GET` | `/orders/my`, `/orders/:id` | View order history or track specific order |
| `PATCH` | `/orders/:id/cancel` | Cancel a newly `placed` order |
| `POST` | `/reviews` | Submit review for a delivered order |
| `GET` / `PATCH` | `/notifications`, `/notifications/read-all` | View or mark notifications read |
| `GET` / `POST` | `/support/my`, `/support` | View or submit support tickets |

**Example Request (`POST /api/orders`):**
```json
{
  "restaurantId": "RESTAURANT_ID",
  "items": [{ "menuItemId": "DISH_ID", "quantity": 2 }],
  "deliveryAddress": "House 21, Model Town, Rewari, Haryana 123401",
  "phone": "9000000002",
  "paymentMethod": "upi",
  "couponCode": "WELCOME50"
}
```

**Example Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": { "orderNumber": "FD-12345678-101", "status": "placed", "total": 405 }
}
```

### 3. Restaurant Owner Endpoints (`JWT` + `restaurant` or `admin`)
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/restaurants/mine` | List owned restaurants |
| `POST` / `PUT` | `/restaurants`, `/restaurants/:id` | Create or update owned restaurant |
| `POST` / `PUT` / `DELETE` | `/menu`, `/menu/:id` | Create, update, or delete menu items |
| `POST` | `/upload` | Upload restaurant or dish image (Multer) |
| `GET` | `/orders/restaurant` | View incoming orders for owned restaurants |
| `GET` | `/orders/restaurant/analytics` | Sales summary, revenue, avg rating & top dishes |
| `PATCH` | `/orders/:id/status` | Update status (`confirmed`, `preparing`, `ready_for_pickup`, `cancelled`) |

### 4. Delivery Partner Endpoints (`JWT` + `delivery`)
| Method | Endpoint | Purpose |
|---|---|---|
| `PATCH` | `/auth/online` | Toggle online/offline availability |
| `GET` | `/orders/delivery` | View assigned deliveries (`?scope=active\|history`) |
| `GET` | `/orders/delivery/earnings` | View completed runs & total earnings |
| `PATCH` | `/orders/:id/accept-delivery` | Accept assigned delivery |
| `PATCH` | `/orders/:id/status` | Update status (`picked_up`, `out_for_delivery`, `delivered`) |

### 5. Admin Endpoints (`JWT` + `admin`)
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/admin/dashboard`, `/admin/analytics/daily-orders` | Platform KPIs & 30-day order analytics |
| `GET` / `POST` | `/admin/users` | List users or create staff accounts |
| `PATCH` | `/admin/users/:id/role`, `/admin/users/:id/status` | Update user role or active status |
| `GET` | `/admin/delivery-partners` | List delivery partners for dispatch |
| `PATCH` | `/orders/:id/assign` | Assign delivery partner to order |
| `PATCH` / `DELETE` | `/restaurants/:id/approval`, `/restaurants/:id` | Approve/reject/suspend or delete restaurants |
| `GET` / `POST` / `PUT` / `DELETE` | `/coupons/all`, `/coupons`, `/coupons/:id` | Manage promo coupons |
| `GET` / `DELETE` | `/admin/reviews`, `/admin/reviews/:id` | Moderate customer reviews |
| `POST` / `DELETE` | `/admin/categories`, `/admin/categories/:id` | Manage food categories |
| `GET` / `PATCH` | `/support`, `/support/:id` | View and resolve support tickets |

---

## Project Structure & Notes

```text
food-ordering-delivery/
├── public/images/       # Local food, category, and restaurant photos
├── server/              # Express API, Mongoose models, controllers, routes, sockets, seed, tests
├── src/                 # React 18 SPA (components, context, pages, services, styles)
├── docs/                # Capstone compliance report
├── .env.example         # Environment template
├── package.json         # Monorepo scripts & dependencies
└── README.md            # Project documentation
```

- **Notes:** Payments (`cash`, `upi`, `card`, `mock_online`) are simulated for academic demo; order tracking uses real-time 7-step Socket.IO status updates rather than live GPS. See [CAPSTONE_COMPLIANCE_REPORT.md](docs/CAPSTONE_COMPLIANCE_REPORT.md) for the full rubric self-audit.

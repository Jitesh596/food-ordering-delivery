# QuickBite — Food Ordering & Delivery System

QuickBite is a full-stack food ordering and delivery capstone project. Customers can discover neighbourhood restaurants, browse menus, add items to a cart, place orders and follow status updates. Restaurant staff manage incoming orders, delivery partners update assigned deliveries, and administrators oversee users, restaurants, orders and platform metrics.

> **Project status:** This repository contains a runnable educational full-stack implementation. It includes working authentication, MongoDB persistence, REST APIs, role-based authorization, restaurant/menu management APIs, checkout, order assignment, status-based tracking, reviews and an admin dashboard. The online-payment option is intentionally simulated; it does not connect to a real payment gateway. Tracking is based on order status updates, not live GPS.

## Contents

- [A. Problem Statement](#a-problem-statement)
- [B. Solution and Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors and User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Security and Validation](#security-and-validation)
- [Testing Checklist](#testing-checklist)
- [Limitations and Future Scope](#limitations-and-future-scope)

---

## A. Problem Statement

Ordering food from local restaurants can involve searching across multiple sources, calling restaurants to confirm availability, sharing delivery details manually and repeatedly asking for order updates. Small restaurants may also lack a simple digital workflow for receiving orders and coordinating delivery partners.

QuickBite provides a single web application for customers, restaurant teams, delivery partners and platform administrators. The target users are:

- **Customers** who want to discover restaurants, order food and check order progress.
- **Restaurant teams** who need to publish menu items and process incoming orders.
- **Delivery partners** who need to see their assigned deliveries and update delivery progress.
- **Administrators** who need to manage staff accounts and monitor activity across the platform.

The application demonstrates a practical digital ordering workflow, from restaurant discovery through order placement to delivery completion and customer feedback.

## B. Solution & Technology Stack

### Main Features

| Module | Implemented functionality |
|---|---|
| Authentication | Customer registration, login, password hashing and JWT-based authentication |
| Restaurant discovery | Browse open restaurants and search by name, cuisine or description |
| Menu | Restaurant menu retrieval, category grouping and availability |
| Cart and checkout | Add/remove items, change quantities, delivery address and payment selection |
| Orders | Create orders, view customer orders and view role-specific order queues |
| Delivery assignment | Admin assigns an available delivery-partner account to an order |
| Order tracking | Status history and role-based status updates |
| Reviews | Customers can review their own delivered orders once |
| Admin | Dashboard aggregation, user listing, staff creation, role management and delivery-partner listing |

### Technology Stack

| Technology | Use in this project |
|---|---|
| React 18 | Component-based frontend and state-driven UI |
| Vite | Frontend development server and production build |
| JavaScript (ES modules) | Frontend and backend application logic |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API routing and middleware |
| MongoDB | Persistent document database |
| Mongoose | Schemas, references, validation, indexes, queries and aggregation |
| JWT (`jsonwebtoken`) | Stateless access tokens |
| bcryptjs | Password hashing and password comparison |
| Helmet | Basic HTTP security headers |
| CORS | Controlled frontend/backend cross-origin access |
| express-rate-limit | Rate limiting on authentication endpoints |
| morgan | HTTP request logging during development |
| Lucide React | Interface icons |

### How the Technologies Work Together

1. The React application sends HTTP requests to the Express API using `fetch`.
2. The Express routes validate the request and call Mongoose models.
3. Mongoose reads from or writes to MongoDB collections.
4. Login returns a signed JWT. The frontend sends it in the `Authorization: Bearer <token>` header on protected requests.
5. Authentication middleware verifies the token and loads the user. Role middleware checks whether that actor is allowed to access the route.
6. The API sends JSON responses to React, which updates the displayed interface.

## C. How to Run the Application

### Prerequisites

Install the following software:

- Node.js 18 or later (Node.js 20 LTS recommended)
- npm (included with Node.js)
- MongoDB 7 locally, MongoDB Community Server, or a MongoDB Atlas cluster
- Git (to clone the repository)

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd food-ordering-delivery
```

### 2. Start MongoDB

**Option A — Docker (quick local setup):** from the project root run:

```bash
docker compose up -d mongodb
```

This starts MongoDB on `mongodb://127.0.0.1:27017` and stores data in a Docker volume named `quickbite-mongo-data`.

**Option B — Existing local MongoDB:** make sure the MongoDB service is running on port `27017`.

**Option C — MongoDB Atlas:** create a database user, allow the development machine's IP address in Network Access, and copy the application's connection string. Do not commit the connection string or database password to GitHub.

### 3. Configure and start the backend

Open a terminal in the `backend` directory:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update the values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/quickbite
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

On Windows PowerShell, copy the example file with:

```powershell
Copy-Item .env.example .env
```

For MongoDB Atlas, replace `MONGODB_URI` with the Atlas connection URI. Use a long, private value for `JWT_SECRET`.

Seed demo users, restaurants and menu items:

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` to confirm that the API is responding.

### 4. Configure and start the frontend

Open a second terminal in the `frontend` directory:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if you need to change the API URL. The default is:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

### Demo accounts

The seed script creates these accounts. The password for each is `Password123!`.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@quickbite.dev` | `Password123!` |
| Customer | `customer@quickbite.dev` | `Password123!` |
| Restaurant manager | `restaurant@quickbite.dev` | `Password123!` |
| Delivery partner | `delivery@quickbite.dev` | `Password123!` |
| Second restaurant manager | `green@quickbite.dev` | `Password123!` |

These are development-only demo credentials. Change or remove them before any public deployment. Public registration creates **customer** accounts only. Admins can create staff accounts from the admin dashboard.

### 5. Production build

From `frontend`:

```bash
npm run build
npm run preview
```

For deployment, host the frontend and backend separately or configure a reverse proxy. Set `VITE_API_URL`, `MONGODB_URI`, `JWT_SECRET` and `CLIENT_URL` to the correct production values. Do not expose `.env` files.

## D. Actors / User Roles

| Actor | Responsibilities | Permissions |
|---|---|---|
| Customer | Discover food, maintain a basket, order meals and provide feedback | Register/login, browse restaurants and menus, create orders, view own orders, track own order and review own delivered order |
| Restaurant Manager | Maintain a restaurant's menu and process its orders | View orders belonging to owned restaurant(s), add/update/delete own menu items, edit own restaurant details through API, and update order status to confirmed/preparing/ready for pickup/cancelled |
| Delivery Partner | Complete assigned deliveries | View only assigned active deliveries and update them to picked up or delivered |
| Admin | Operate and monitor the platform | View dashboard metrics and users, create staff accounts, update user roles, create/manage restaurants and menu items, view all orders and assign delivery partners |

Authorization is enforced by backend middleware and ownership checks. Frontend navigation is not treated as a security boundary.

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`

**Common response format:** successful responses generally contain `success: true`, a human-readable `message` where appropriate, and a `data` value. Errors contain `success: false` and a `message`.

**Authentication:** for protected endpoints, send:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Public APIs (no login required)

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/health` | API health check | Public |
| POST | `/auth/register` | Register a customer account | Public |
| POST | `/auth/login` | Sign in and receive a JWT | Public |
| GET | `/restaurants` | List open restaurants; supports `search`, `cuisine`, `page`, `limit` query parameters | Public |
| GET | `/restaurants/:id` | Get restaurant details, available menu and recent reviews | Public |
| GET | `/menu` | List menu items; supports `restaurantId`, `category`, `available` query parameters | Public |
| GET | `/reviews/restaurant/:restaurantId` | List restaurant reviews | Public |

#### Example: Customer registration

`POST /api/auth/register`

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "password": "StrongPass123"
}
```

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "_id": "USER_ID",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "role": "customer"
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

Example response (`200 OK`):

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

### Actor: Customer

| Method | Endpoint | Purpose | Authentication / authorization |
|---|---|---|---|
| GET | `/auth/me` | Get the signed-in user's profile | JWT; any signed-in user |
| GET | `/restaurants` | Search and browse restaurants | Public |
| GET | `/restaurants/:id` | View a restaurant and its menu | Public |
| GET | `/menu?restaurantId=:id` | Browse menu items | Public |
| POST | `/orders` | Place an order | JWT; customer |
| GET | `/orders/my` | View own orders | JWT; customer |
| GET | `/orders/:id` | Track an order and view status history | JWT; order owner, owning restaurant, assigned delivery partner or admin |
| POST | `/reviews` | Review a delivered order | JWT; customer; own delivered order only |

#### Example: Place an order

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

`paymentMethod` accepts `cash` or `mock_online`. The server looks up menu prices in MongoDB and calculates totals; it does not trust a total sent by the browser.

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": {
    "_id": "ORDER_OBJECT_ID",
    "orderNumber": "QB-12345678-456",
    "status": "placed",
    "subtotal": 577,
    "deliveryFee": 29,
    "total": 606,
    "paymentMethod": "cash",
    "paymentStatus": "pending"
  }
}
```

#### Example: Review a delivered order

`POST /api/reviews`

```json
{ "orderId": "ORDER_OBJECT_ID", "rating": 5, "comment": "Fresh food and quick delivery." }
```

The order must belong to the logged-in customer and have `status: "delivered"`. A unique database index prevents multiple reviews for the same order.

### Actor: Restaurant Manager

| Method | Endpoint | Purpose | Authentication / authorization |
|---|---|---|---|
| POST | `/restaurants` | Create a restaurant | JWT; restaurant manager or admin |
| PUT | `/restaurants/:id` | Update restaurant details | JWT; owner or admin |
| POST | `/menu` | Add a menu item | JWT; owner of restaurant or admin |
| PUT | `/menu/:id` | Update menu item or availability | JWT; owner of restaurant or admin |
| DELETE | `/menu/:id` | Delete a menu item | JWT; owner of restaurant or admin |
| GET | `/orders/restaurant` | View orders for owned restaurant(s) | JWT; restaurant manager or admin |
| GET | `/orders/:id` | View a permitted order | JWT; owning restaurant or admin |
| PATCH | `/orders/:id/status` | Update kitchen status | JWT; owning restaurant or admin |

#### Example: Add a menu item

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

#### Example: Update an order status

`PATCH /api/orders/ORDER_OBJECT_ID/status`

```json
{ "status": "preparing", "note": "The kitchen has started preparing the order." }
```

Restaurant managers can set `confirmed`, `preparing`, `ready_for_pickup` or `cancelled`, and only for restaurants they own.

### Actor: Delivery Partner

| Method | Endpoint | Purpose | Authentication / authorization |
|---|---|---|---|
| GET | `/orders/delivery` | View assigned active deliveries | JWT; delivery partner or admin |
| GET | `/orders/:id` | View a permitted assigned order | JWT; assigned partner or admin |
| PATCH | `/orders/:id/status` | Mark a delivery picked up or delivered | JWT; assigned delivery partner or admin |

#### Example: Update delivery progress

`PATCH /api/orders/ORDER_OBJECT_ID/status`

```json
{ "status": "picked_up", "note": "Order collected from the restaurant." }
```

A delivery partner can update only an order assigned to their account, and can set `picked_up` or `delivered`.

### Actor: Admin

| Method | Endpoint | Purpose | Authentication / authorization |
|---|---|---|---|
| GET | `/admin/dashboard` | Aggregated platform totals, revenue, order statuses and recent orders | JWT; admin |
| GET | `/admin/users` | List users; optionally filter with `?role=delivery` | JWT; admin |
| POST | `/admin/users` | Create a restaurant, delivery or admin staff account | JWT; admin |
| PATCH | `/admin/users/:id/role` | Change a user's role | JWT; admin |
| GET | `/admin/delivery-partners` | List delivery-partner accounts for assignment | JWT; admin |
| GET | `/admin/analytics/daily-orders` | Aggregate daily order count and sales for the last 30 days | JWT; admin |
| PATCH | `/orders/:id/assign` | Assign a delivery partner to an order | JWT; admin |
| GET | `/orders/restaurant` | View all orders | JWT; admin |
| PATCH | `/orders/:id/status` | Update an order status | JWT; admin |
| POST/PUT/DELETE | `/restaurants`, `/restaurants/:id`, `/menu` and `/menu/:id` | Manage restaurants and menu items | JWT; admin |

#### Example: Create a delivery partner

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

#### Example: Assign a delivery partner

`PATCH /api/orders/ORDER_OBJECT_ID/assign`

```json
{ "deliveryPartnerId": "DELIVERY_USER_OBJECT_ID" }
```

The selected user must have the `delivery` role.

#### Example: Admin dashboard response

`GET /api/admin/dashboard`

```json
{
  "success": true,
  "data": {
    "users": 5,
    "restaurants": 3,
    "menuItems": 10,
    "orders": 12,
    "revenue": 4560,
    "orderStatuses": [
      { "_id": "delivered", "count": 7 },
      { "_id": "preparing", "count": 3 }
    ],
    "recentOrders": []
  }
}
```

The values above are illustrative; actual values depend on the database contents.

### Common HTTP status codes

| Status | Meaning |
|---|---|
| 200 | Request completed successfully |
| 201 | Resource created successfully |
| 400 | Invalid input, validation failure or invalid order state |
| 401 | Missing, invalid or expired JWT; or invalid credentials |
| 403 | Authenticated actor lacks the required role or ownership |
| 404 | Requested resource or route was not found |
| 409 | Duplicate value, such as an existing email or review |
| 500 | Unexpected server error |

---

## Database Design

MongoDB database name used by the local default connection: **`quickbite`**.

| Collection | Important fields | Relationships / purpose |
|---|---|---|
| `users` | `name`, `email`, `phone`, `password`, `role` | Customers, restaurant managers, delivery partners and admins |
| `restaurants` | `name`, `cuisine`, `address`, `deliveryFee`, `owner` | `owner` references a user with the restaurant role |
| `menuitems` | `restaurant`, `name`, `category`, `price`, `isAvailable` | Each menu item references a restaurant |
| `orders` | `orderNumber`, `customer`, `restaurant`, `items`, `total`, `status`, `assignedDeliveryPartner` | References customer, restaurant and optional delivery partner; order items preserve the purchased name and price |
| `reviews` | `restaurant`, `customer`, `order`, `rating`, `comment` | Each review references one delivered order and its customer/restaurant |

### Relationships

- One restaurant manager can own multiple restaurants.
- One restaurant can have multiple menu items.
- One customer can place multiple orders.
- Each order belongs to one restaurant and one customer.
- An order can be assigned to one delivery partner.
- A delivered order can have at most one review.

### MongoDB / Mongoose concepts demonstrated

- Mongoose schemas and models for all five collections.
- Required fields, enums, minimums, maximums, trimming and custom array validation.
- References using `ObjectId` and `populate()` for related documents.
- Unique indexes for user email, order number and one-review-per-order.
- Search and lookup indexes for roles, restaurant ownership, order status and references.
- Text index on restaurant name, cuisine and description (the current search endpoint uses case-insensitive field matching).
- CRUD operations across users, restaurants, menu items, orders and reviews.
- Aggregation pipeline using `$match`, `$group`, `$sum`, `$dateToString` and `$sort` for dashboard statistics and daily order analytics.

## Project Structure

```text
food-ordering-delivery/
├── README.md
├── docker-compose.yml
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── restaurantRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── adminRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   └── utils/
│       ├── asyncHandler.js
│       └── token.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── main.jsx
        └── styles.css
```

## Security and Validation

- Passwords are hashed with bcryptjs before storage; the password field is excluded from normal user queries and JSON output.
- Public registration always creates a customer role; users cannot grant themselves admin, restaurant or delivery permissions.
- JWT is required for protected routes and role checks are performed server-side.
- Restaurant ownership and assigned-delivery-partner checks are performed for sensitive operations.
- Order prices and totals are calculated on the backend using current menu item prices.
- Mongoose validation and route-level checks reject missing or invalid input.
- Helmet sets common security headers, the authentication endpoints are rate-limited, and JSON request bodies are limited to 1 MB.
- Configure `CLIENT_URL` narrowly in deployment and use HTTPS in production.

## Testing Checklist

1. Start MongoDB, seed the database and run both frontend and backend.
2. Log in as the demo customer and browse restaurants.
3. Open a restaurant, add a menu item to the cart and place a cash-on-delivery order.
4. Log in as the restaurant manager and update the order to `confirmed`, `preparing` and `ready_for_pickup`.
5. Log in as admin, create or use a delivery partner and assign that partner to the order.
6. Log in as the assigned delivery partner and update the order to `picked_up` and `delivered`.
7. Log back in as the customer, check the order and submit a review.
8. Log in as admin and inspect the dashboard metrics and order status aggregation.
9. Try protected endpoints without a token and with the wrong role; they should return `401` or `403`.

## Limitations and Future Scope

The project is an academic demonstration and should be extended before production use. The demo online-payment option marks a mock transaction as paid but does not charge a card or wallet. Order tracking reflects backend status updates and does not include live GPS maps or push notifications. Other possible extensions include a real payment gateway, image uploads to cloud storage, email/SMS notifications, live delivery location, restaurant opening hours, inventory reservation, automated tests and deployment pipelines.

---

**Capstone reminder:** Update the GitHub repository URL, add your own screenshots and diagrams, and verify the implementation against your instructor's complete Web Development 3 syllabus before submission. Do not claim features as implemented unless you have tested them in the running application.

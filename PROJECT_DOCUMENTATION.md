# Furniture Shop - Project Documentation

**Comprehensive technical reference**  
Frontend: React + Vite + Tailwind CSS  
Backend: Node.js + Express + Mongoose  
Database: MongoDB  
Repository: [Satpal2004/Furniture-Shop-Ecommerce-Website](https://github.com/Satpal2004/Furniture-Shop-Ecommerce-Website)

> This document consolidates the detailed project notes, feature descriptions, data models, API contracts, development stages, implementation guidance, operational instructions and future roadmap supplied for this project. Repeated explanations have been grouped, formatting has been normalized, and project paths have been aligned to the actual repository (`furnitureClient` and `furnitureServer`). A feature described as a foundation or planned capability should not be interpreted as proof that every edge case has been production-tested.

---

# Contents

1. [Project Overview](#project-overview)
2. [Goals and Design Principles](#goals-and-design-principles)
3. [Current Feature Set](#current-feature-set)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Development Stages](#project-development-stages)
7. [Frontend Architecture](#frontend-architecture)
8. [Backend Architecture](#backend-architecture)
9. [Database Architecture and Models](#database-architecture-and-models)
10. [API Reference](#api-reference)
11. [Authentication System](#authentication-system)
12. [Cart System](#cart-system)
13. [Checkout, Orders and Inventory](#checkout-orders-and-inventory)
14. [Frontend API Service and Contexts](#frontend-api-service-and-contexts)
15. [Shop and Product Data Flow](#shop-and-product-data-flow)
16. [Admin Authorization and Routing](#admin-authorization-and-routing)
17. [Environment Variables](#environment-variables)
18. [Installation and Local Development](#installation-and-local-development)
19. [Docker and Docker Compose](#docker-and-docker-compose)
20. [MongoDB Setup](#mongodb-setup)
21. [Deployment Architecture](#deployment-architecture)
22. [Image and Asset Handling](#image-and-asset-handling)
23. [Business Rules](#business-rules)
24. [Security Requirements](#security-requirements)
25. [Frontend UX and Design Language](#frontend-ux-and-design-language)
26. [Animations and Visual Direction](#animations-and-visual-direction)
27. [Loading, Error and Empty States](#loading-error-and-empty-states)
28. [Testing Strategy](#testing-strategy)
29. [Troubleshooting](#troubleshooting)
30. [Repository Structure](#repository-structure)
31. [Development Guidelines](#development-guidelines)
32. [Future Stages and Product Vision](#future-stages-and-product-vision)
33. [Stage Completion Checklist](#stage-completion-checklist)
34. [Performance Considerations](#performance-considerations)
35. [License and Project Notes](#license-and-project-notes)

---

# 1. Project Overview

Furniture Shop is a furniture-focused e-commerce application designed around a premium, editorial visual experience while retaining the core functionality expected from an online store. It is being developed as a production-oriented storefront rather than a static UI demonstration.

The customer experience is intended to support:

- Browsing products and categories.
- Search, filtering and sorting.
- Product detail pages.
- Cart operations and cart persistence for authenticated users.
- Checkout and shipping information.
- Order creation, history and status tracking.
- Account and profile functionality.

The administrative experience includes management areas for products, categories, orders, customers, inventory and enquiries, together with backend admin authorization. Individual admin areas should be tested against the current code before being described as fully production-complete.

The longer-term direction includes interactive 3D product views and a configurable furniture builder using Three.js/WebGL.

## Project identity

- Repository: `https://github.com/Satpal2004/Furniture-Shop-Ecommerce-Website`
- Frontend directory: `furnitureClient`
- Backend directory: `furnitureServer`
- Production backend URL currently deployed on Render: `https://furniture-backend-9r76.onrender.com`

---

# 2. Goals and Design Principles

The primary goal is to make the frontend depend on real backend data for commerce workflows rather than relying on hardcoded product arrays as the system of record.

The core request/data path is:

```text
React UI
   |
   v
Frontend API service
   |
   v
Express routes
   |
   v
Controllers and middleware
   |
   v
Mongoose models
   |
   v
MongoDB
```

The backend remains the source of truth for:

- Authentication and identity.
- Authorization and user roles.
- Product and category records.
- Cart ownership.
- Current product prices and stock.
- Order totals and order snapshots.
- Inventory changes.
- Payment state when payment integration is added.

Development follows a feature-by-feature cycle:

```text
Feature UI
   -> API
   -> Database
   -> Frontend integration
   -> Testing
```

The practical priority is correctness and security before visual polish and animation:

```text
Functionality -> Correctness -> Security -> UX/UI -> Animation -> Performance
```

---

# 3. Current Feature Set

The project documentation records Stages 1-6 as progressively implemented foundations. Payment gateway processing is intentionally deferred to a later stage. Production hardening and comprehensive automated testing remain separate work items.

## 3.1 Product catalogue

- Products stored in MongoDB through Mongoose.
- Product API and category API.
- Product/category relationship through MongoDB ObjectId references.
- Product image path array.
- Price, description and material.
- Dimensions: width, height and depth.
- Available colors.
- Stock quantity and featured flag.
- Created and updated timestamps.

## 3.2 Shop experience

- Dynamic product loading from the API.
- Dynamic category loading.
- Product search by name, material and description.
- Category filtering.
- Price ascending and descending sorting.
- Name sorting.
- Featured/default ordering.

## 3.3 Authentication

- Registration, login and logout flows.
- Password hashing with bcrypt.
- JWT authentication.
- Persistent frontend token handling.
- Profile endpoint.
- Protected customer routes.
- User and admin roles.
- Backend authentication and admin middleware.

## 3.4 Cart

- Persistent cart for authenticated users.
- Add and remove products.
- Increase/decrease quantity and direct quantity updates.
- Product population in cart responses.
- Stock validation when adding or updating quantities.
- Cart count and subtotal.

## 3.5 Checkout and orders

- Checkout uses cart data rather than a hardcoded cart array.
- Authenticated checkout.
- Customer and contact information.
- Shipping address.
- Delivery-method UI foundation.
- Order summary and order creation API.
- Empty-cart protection.
- Loading, error and success states.
- Order ID display and order-history navigation.

Order records are intended to snapshot the purchased product details and shipping information so that historical orders do not change when catalogue records are edited later.

## 3.6 Inventory

- Stock is stored on Product documents.
- Stock checked when adding or updating cart quantities.
- Stock checked again during checkout.
- Inventory is decremented when an order is successfully created.
- Conditional/atomic stock updates are used to avoid selling quantities that are no longer available.
- Checkout is designed to use a database transaction for order and inventory operations.

Transaction behavior depends on MongoDB deployment capabilities; verify it against the actual Atlas cluster and test rollback paths.

## 3.7 Admin foundation

- User roles: `user` and `admin`.
- Authentication middleware and admin-only middleware.
- Admin-protected order endpoints.
- Admin order-status update endpoint.
- Frontend admin route protection foundation.
- Admin management areas include dashboard, products, categories, orders, customers and enquiries.

The detailed roadmap still lists full admin product/order/inventory workflow completion as an item to verify or expand.

---

# 4. Technology Stack

## Frontend

- React 19.
- Vite 8.
- Tailwind CSS 4 with the Vite plugin.
- React Router.
- JavaScript and JSX.
- Lucide React and React Icons.
- GSAP and GSAP ScrollTrigger.
- Motion.
- Three.js, React Three Fiber and Drei for 3D experiences.
- Zustand is available in the project dependency set.

## Backend

- Node.js.
- Express 5.
- Mongoose 9.
- MongoDB.
- dotenv.
- CORS.
- bcryptjs.
- jsonwebtoken.

## Development and operations

- VS Code.
- npm and package lockfiles.
- Postman or Thunder Client.
- MongoDB Atlas and/or MongoDB Compass.
- Git and GitHub.
- Docker and Docker Compose.
- Nginx for the containerized frontend.
- Render for the deployed backend.
- Vercel planned for the frontend deployment.

---

# 5. Application Architecture

## 5.1 Request architecture

```text
                         CUSTOMER / ADMIN
                                |
                                v
                         React + Vite app
                                |
                    +-----------+-----------+
                    |                       |
                 Contexts                API service
              Auth / Cart                    |
                    |                       |
                    +-----------+-----------+
                                |
                                v
                         Node + Express API
                                |
              +-----------------+-----------------+
              |                 |                 |
           Routes          Middleware        Controllers
              |                 |                 |
              +-----------------+-----------------+
                                |
                                v
                             Mongoose
                                |
                                v
                             MongoDB
```

## 5.2 Commerce flow

```text
Product catalogue
      |
      v
     Cart
      |
      v
   Checkout
      |
      v
 Stock validation
      |
      v
 Order creation
      |
      v
 Inventory deduction
      |
      v
 Cart clearing
      |
      v
 Order history
```

## 5.3 Responsibility boundary

The frontend is responsible for presentation, user interaction and calling APIs. The backend validates identity, authorization, stock, prices and order operations. MongoDB stores persistent application data.

---

# 6. Project Development Stages

## Stage 1 - Planning and website definition

Defined customer and administration journeys, major pages, entities and long-term features.

Customer journey:

```text
Home -> Shop -> Product Details -> Cart -> Checkout -> Payment -> Order History
```

Admin areas:

```text
Dashboard
├── Products
├── Categories
├── Orders
├── Users / Customers
├── Inventory
└── Enquiries and future features
```

## Stage 2 - Frontend and UI/UX

Established a reusable React page/component structure and a furniture-brand visual direction.

Important UI areas include navbar, hero sections, product grids/cards, shop filters, search, product details, cart, checkout, login, registration, profile, orders, footer, admin dashboard, category management, product management, customer management and enquiries.

Core color tokens:

```text
Background: #f0ddbc
Dark accent: #411900
```

## Stage 3 - Node, Express, MongoDB and catalogue APIs

Implemented the backend foundation with database configuration, controllers, models and routes for products and categories.

Product endpoints:

```http
GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
```

Category endpoints:

```http
GET    /api/categories
GET    /api/categories/:id
POST   /api/categories
PUT    /api/categories/:id
DELETE /api/categories/:id
```

## Stage 4 - React/API integration

The frontend API service centralizes the API base URL and catalogue requests. The Shop page fetches products, while category filters are populated from the category API. Search and sorting operate on the loaded product data.

Typical flow:

```text
Shop.jsx -> getProducts() -> GET /api/products -> Express -> MongoDB
         -> product state -> search/filter/sort -> product cards
```

## Stage 5 - Authentication

Implemented the User model, bcrypt hashing, JWT generation and verification, registration, login, profile retrieval, authentication middleware, admin middleware and React AuthContext integration.

Authentication endpoints:

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
```

## Stage 6 - Cart, orders and inventory

Implemented the cart model and endpoints, CartContext, authenticated checkout, order model, order creation, customer order history, stock checks and inventory decrement.

The backend loads the authenticated user's cart and current product records, validates stock, calculates totals, creates order snapshots, updates stock and clears the cart as part of the order workflow.

## Stage 7 - Payment (planned)

Payment gateway integration is not yet complete. Planned work includes payment-order creation, card/UPI options, signature verification, webhooks, failed-payment handling, refund state and marking orders as paid only after backend verification.

## Stage 8 - Admin dashboard expansion

Planned/expanding areas include dashboard statistics, product CRUD, category CRUD, order management, customer management, inventory management and order-status updates.

## Stage 9 - Advanced furniture features

Potential additions include wishlist, reviews, advanced filters, full product dimensions, interactive 360-degree views and a configurable furniture builder.

---

# 7. Frontend Architecture

The frontend directory is `furnitureClient`.

A representative structure is:

```text
furnitureClient/
├── public/
│   └── images/
├── src/
│   ├── assets/
│   │   └── images/
│   ├── components/
│   ├── context/
│   │   ├── AuthProvider.jsx
│   │   └── CartContext.jsx
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Shop.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Profile.jsx
│   │   ├── Orders.jsx
│   │   └── admin/
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   └── main.jsx
├── Dockerfile
├── nginx.conf
├── package.json
└── vite.config.js
```

Additional pages and components may exist in the current source tree. This is an architectural guide, not a command to rename or move existing files.

---

# 8. Backend Architecture

The backend directory is `furnitureServer`.

```text
furnitureServer/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   ├── categoryController.js
│   ├── cartController.js
│   └── orderController.js
├── middleware/
│   ├── authMiddleware.js
│   └── adminMiddleware.js
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Category.js
│   ├── Cart.js
│   └── Order.js
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── categoryRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── services/
├── images/
├── seed/
├── server.js
├── Dockerfile
└── package.json
```

Responsibilities are separated so route definitions remain focused, middleware handles cross-cutting concerns, and controllers contain request/business logic.

---

# 9. Database Architecture and Models

Core collections include:

```text
users
categories
products
carts
orders
```

The current local database may also contain configurator-related collections such as furniture templates, parts, materials and configurations.

## 9.1 Relationships

```text
Category
  └── Product.category

User
  ├── Cart.user
  └── Order.user

Product
  ├── Cart.items.product
  └── Order.items.product
```

Mongoose ObjectId references are used for relationships. Order item details are also stored as snapshots.

## 9.2 Product model

Representative shape:

```javascript
{
  name: String,
  slug: String,
  description: String,
  price: Number,
  images: [String],
  category: ObjectId,
  material: String,
  dimensions: {
    width: Number,
    height: Number,
    depth: Number
  },
  colors: [String],
  stock: Number,
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

| Field | Type | Purpose |
|---|---|---|
| `name` | String | Product name |
| `slug` | String | URL-friendly unique identifier |
| `description` | String | Product description |
| `price` | Number | Current selling price |
| `images` | String array | Image paths or URLs |
| `category` | ObjectId | Category reference |
| `material` | String | Furniture material |
| `dimensions.width` | Number | Width |
| `dimensions.height` | Number | Height |
| `dimensions.depth` | Number | Depth |
| `colors` | String array | Available colors |
| `stock` | Number | Available inventory |
| `featured` | Boolean | Featured-product flag |

The current Product schema includes required validation for fields such as name, description, price, material and stock. See the source model for the authoritative constraints.

## 9.3 Category model

Representative shape:

```javascript
{
  name: String,
  slug: String,
  description: String,
  image: String,
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

The category system has included Living Room, Bedroom, Dining, Office and Decor, and can be extended with outdoor furniture, storage, lighting, tables, sofas and chairs.

## 9.4 User model

Representative shape:

```javascript
{
  name: String,
  email: String,
  password: String, // bcrypt hash only
  role: String,
  addresses: [],
  createdAt: Date,
  updatedAt: Date
}
```

Known roles:

```text
user
admin
```

Passwords must never be stored in plain text.

## 9.5 Cart model

Representative shape:

```javascript
{
  user: ObjectId,
  items: [
    {
      product: ObjectId,
      quantity: Number
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

The application is designed around one persistent cart per authenticated user. Product data is populated when cart data is returned.

## 9.6 Order model

Representative shape:

```javascript
{
  user: ObjectId,
  items: [
    {
      product: ObjectId,
      name: String,
      image: String,
      price: Number,
      quantity: Number,
      subtotal: Number
    }
  ],
  shippingAddress: {
    fullName: String,
    phone: String,
    addressLine: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  subtotal: Number,
  shippingCost: Number,
  total: Number,
  paymentStatus: String,
  orderStatus: String,
  createdAt: Date,
  updatedAt: Date
}
```

Payment statuses used/planned:

```text
pending
paid
failed
refunded
```

Order statuses used/planned:

```text
pending
confirmed
processing
shipped
delivered
cancelled
```

---

# 10. API Reference

The API base path is `/api`. The frontend's `VITE_API_URL` should therefore include `/api`. The Express application also mounts a configurator router at `/api/configurator`; consult `furnitureServer/routes/configuratorRoutes.js` for its exact route definitions.

## 10.1 Health check

```http
GET /
```

Expected response:

```json
{
  "success": true,
  "message": "Furniture Shop API is running"
}
```

## 10.2 Products

```http
GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
POST   /api/products/bulk
```

Example product body:

```json
{
  "name": "Oak Lounge Chair",
  "slug": "oak-lounge-chair",
  "description": "A handcrafted oak lounge chair.",
  "price": 24999,
  "images": [
    "/images/products/oak-lounge-chair-1.jpg",
    "/images/products/oak-lounge-chair-2.jpg"
  ],
  "category": "CATEGORY_ID",
  "material": "Solid Oak Wood",
  "dimensions": {
    "width": 78,
    "height": 82,
    "depth": 76
  },
  "colors": ["Natural Oak", "Walnut"],
  "stock": 12,
  "featured": true
}
```

Use a real category ObjectId for `category`. Product creation should be validated by the backend model/controller.

## 10.3 Categories

```http
GET    /api/categories
GET    /api/categories/:id
POST   /api/categories
PUT    /api/categories/:id
DELETE /api/categories/:id
```

Example category body:

```json
{
  "name": "Living Room",
  "slug": "living-room",
  "description": "Furniture for living spaces.",
  "image": "/images/categories/living-room.jpg",
  "featured": true
}
```

## 10.4 Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
```

Registration example:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "replace-with-a-test-password"
}
```

Login example:

```json
{
  "email": "test@example.com",
  "password": "replace-with-a-test-password"
}
```

The backend checks input, verifies whether an email already exists, hashes passwords, stores the user and generates a JWT. Responses must not expose password hashes.

## 10.5 Cart

All cart endpoints require authentication.

```http
GET    /api/cart
POST   /api/cart
PUT    /api/cart/:productId
DELETE /api/cart/:productId
DELETE /api/cart
```

Add-item body:

```json
{
  "productId": "PRODUCT_ID",
  "quantity": 2
}
```

Update-quantity body:

```json
{
  "quantity": 3
}
```

The backend validates product ID, product existence, positive integer quantity and stock availability. Existing cart quantity plus the requested quantity must not exceed available stock.

## 10.6 Customer orders

```http
POST /api/orders
GET  /api/orders/my
GET  /api/orders/my/:id
```

Create-order body:

```json
{
  "shippingAddress": {
    "fullName": "Test User",
    "phone": "9876543210",
    "addressLine": "123 Main Road, Apartment 2",
    "city": "Jamshedpur",
    "state": "Jharkhand",
    "postalCode": "831001",
    "country": "India"
  }
}
```

The backend should use the authenticated user's cart and live product data to calculate the order. It should not accept frontend-submitted prices as authoritative.

## 10.7 Admin orders

```http
GET   /api/orders
PATCH /api/orders/:id/status
```

These routes require authentication and admin authorization.

## 10.8 Authorization header

Protected API requests use:

```http
Authorization: Bearer <JWT>
```

## 10.9 Response conventions

Common collection response:

```json
{
  "success": true,
  "count": 10,
  "products": []
}
```

Common success response:

```json
{
  "success": true,
  "message": "Operation completed"
}
```

Common error response:

```json
{
  "success": false,
  "message": "Product not found"
}
```

Exact response fields vary by endpoint; the route/controller implementation is authoritative.

---

# 11. Authentication System

Authentication uses bcrypt password hashing and JWT access tokens.

## Registration flow

```text
Registration form
      |
      v
POST /api/auth/register
      |
      v
Validate fields and check duplicate email
      |
      v
Hash password with bcrypt
      |
      v
Create user in MongoDB
      |
      v
Generate JWT
      |
      v
Return safe user information and token
```

## Login flow

```text
Login form
    |
    v
POST /api/auth/login
    |
    v
Find user by email
    |
    v
Compare password with bcrypt hash
    |
    v
Generate JWT
    |
    v
Frontend AuthContext updates session state
```

## Protected request flow

The frontend sends a bearer token. Backend authentication middleware verifies the token and attaches authenticated identity to the request. Admin middleware additionally checks the user's role.

Conceptually:

```text
Valid JWT + role === "admin" -> admin operation permitted
Valid JWT + role !== "admin" -> forbidden
Missing/invalid JWT -> unauthorized
```

The frontend may store a token in localStorage as part of the current implementation. This has XSS-related trade-offs and should be reviewed before production use. Never treat frontend route protection as the security boundary.

---

# 12. Cart System

The cart is tied to an authenticated user through `Cart.user`.

The backend is expected to verify:

- Product ID is valid.
- Product exists.
- Quantity is a positive integer.
- Stock is sufficient.
- The requested quantity does not cause the cart total to exceed stock.
- Cart reads and writes are scoped to the authenticated user.

Typical flow:

```text
Product card -> add item -> API -> validate -> persist cart
Cart page -> update/remove/clear -> API -> persist changes
Navbar -> read shared CartContext -> show cart count
Checkout -> use cart summary -> create order request
```

If no cart exists for an authenticated user, the API may create an empty cart as described by the application behavior.

---

# 13. Checkout, Orders and Inventory

## 13.1 Checkout flow

```text
Authenticated customer
        |
        v
Load customer's cart
        |
        v
Reject empty cart
        |
        v
Load current product records
        |
        v
Validate available stock
        |
        v
Calculate line subtotals and order totals
        |
        v
Create order snapshot
        |
        v
Decrement inventory
        |
        v
Clear cart
        |
        v
Return order confirmation
```

## 13.2 Price and inventory rules

The backend must retrieve current prices and stock from MongoDB. It must not trust the browser's calculated total, stock value or product identity.

An order item snapshots values such as product reference, product name, image, unit price, quantity and subtotal. This preserves historical order information if the product is later edited.

## 13.3 Inventory example

```text
Current stock: 10
Purchased quantity: 2
New stock after successful order: 8
```

Stock update should be conditional on sufficient stock, for example conceptually:

```text
Find product where stock >= requested quantity
Then decrement stock by requested quantity
```

## 13.4 Transaction considerations

The order and stock operations are designed to be transactional. If any step fails, the intended behavior is to roll back the transaction rather than leave a partial order or inventory update. Confirm that the production MongoDB deployment supports transactions and test success, failure and concurrent-checkout cases.

## 13.5 Order history

Customer order queries must be scoped to both the requested order and the authenticated user. This prevents one customer from retrieving another customer's order by guessing an ID.

The Orders page can show order date, ID, totals, item count, item previews, payment state, order state, delivery timeline, address, item details and refresh/loading/empty/error states. The normal status progression is `pending -> confirmed -> processing -> shipped -> delivered`; cancelled orders use a separate cancelled state. The page also supports expandable order details, item quantities and subtotals, subtotal/shipping/total breakdown, and refresh behavior.

## 13.6 Payment status

Online payment provider integration is not implemented yet. A frontend payment-success screen must never be treated as proof of payment. The backend should set `paymentStatus` to `paid` only after verifying a trusted provider response or webhook.

---

# 14. Frontend API Service and Contexts

## 14.1 API service

API calls are centralized in:

```text
furnitureClient/src/services/api.js
```

The base URL is read from:

```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

The value must include the `/api` suffix, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

Production:

```env
VITE_API_URL=https://furniture-backend-9r76.onrender.com/api
```

Representative API functions include:

```javascript
getProducts()
getProductById(id)
getCategories()
getCart(token)
addToCart(token, productId, quantity)
updateCartItem(token, productId, quantity)
removeFromCart(token, productId)
clearCart(token)
createOrder(token, shippingAddress)
getMyOrders(token)
getMyOrderById(token, orderId)
```

Helpers should check `response.ok`, parse JSON and throw useful errors when a request fails.

## 14.2 AuthContext

AuthContext exposes authentication state and actions such as:

```javascript
{
  user,
  token,
  loading,
  login,
  register,
  logout,
  isAuthenticated,
  isAdmin
}
```

Responsibilities include reading the saved token, validating the session through the profile endpoint, storing the current user and exposing login/register/logout behavior.

## 14.3 CartContext

CartContext exposes shared cart state and actions such as:

```javascript
{
  items,
  loading,
  error,
  cartCount,
  subtotal,
  loadCart,
  addItem,
  updateItem,
  removeItem,
  clear
}
```

The provider order should keep CartProvider inside AuthProvider because cart calls depend on authentication state:

```jsx
<AuthProvider>
  <CartProvider>
    <App />
  </CartProvider>
</AuthProvider>
```

The navbar, product cards, cart page and checkout can then use the same shared cart state.

---

# 15. Shop and Product Data Flow

The intended data flow is:

```text
Shop.jsx
   |
   v
getProducts()
   |
   v
GET /api/products
   |
   v
Express -> MongoDB
   |
   v
Product response
   |
   v
React state
   |
   v
Search / category filter / sorting
   |
   v
Product cards and grid
```

Category data follows:

```text
GET /api/categories -> category state -> filter controls -> filtered products
```

Search fields include product name, material and description. Sorting includes price low-to-high, price high-to-low, name and featured/default ordering.

As catalogue size grows, move pagination, filtering and sorting to the backend rather than loading the entire catalogue into the browser.

---

# 16. Admin Authorization and Routing

## Backend middleware

The authentication middleware (often named `protect`) verifies the bearer token. Admin middleware (often named `adminOnly`) checks that the authenticated user's role is `admin`.

Typical route pattern:

```javascript
router.get("/", protect, adminOnly, controller);
```

## Frontend routing

React Router is used for customer and administration routes. ProtectedRoute improves the user experience by redirecting unauthenticated customers. AdminRoute checks the current user role before rendering admin pages.

Example pattern:

```jsx
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
```

And for administration:

```jsx
<Route
  path="/admin"
  element={
    <AdminRoute>
      <AdminDashboard />
    </AdminRoute>
  }
/>
```

Backend authorization remains mandatory even when frontend guards are present.

---

# 17. Environment Variables

## 17.1 Backend

The backend uses these environment variable names:

```env
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/furniture
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
```

The actual backend `.env` is excluded from Git. Production values are configured in Render's environment settings. Do not put real credentials in documentation, source files or public repositories.

For Render, allow the platform to provide `PORT`; the server listens on `process.env.PORT` and binds to `0.0.0.0`.

## 17.2 Frontend

Local Vite configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

Production Vercel configuration:

```env
VITE_API_URL=https://furniture-backend-9r76.onrender.com/api
```

Anything prefixed with `VITE_` is exposed to the browser bundle. Never put database credentials, JWT signing secrets or private keys in Vite environment variables.

## 17.3 Git ignore

The root `.gitignore` excludes `.env`, `.env.*` and local environment files while allowing `.env.example`. Confirm no real environment file is tracked before pushing:

```powershell
git ls-files | Select-String '(^|/)\.env($|\.)'
git check-ignore -v furnitureClient/.env furnitureServer/.env
```

---

# 18. Installation and Local Development

## 18.1 Prerequisites

- Node.js compatible with the Vite version in the project.
- npm.
- MongoDB Atlas or a local MongoDB instance.
- Git.
- Docker Desktop if using the container workflow.

## 18.2 Clone the repository

```powershell
git clone https://github.com/Satpal2004/Furniture-Shop-Ecommerce-Website.git
cd Furniture-Shop-Ecommerce-Website
```

## 18.3 Install and run backend

```powershell
cd furnitureServer
npm ci
npm run dev
```

The backend development server normally uses port 5000 unless `PORT` is configured differently.

## 18.4 Install and run frontend

Open a second terminal:

```powershell
cd furnitureClient
npm ci
npm run dev
```

Vite usually uses port 5173, but the exact port may change if that port is occupied.

## 18.5 Verify Node and npm

```powershell
node -v
npm -v
```

Prefer the existing lockfiles and `npm ci` for reproducible dependency installation instead of manually reinstalling individual packages.

---

# 19. Docker and Docker Compose

The repository includes Dockerfiles for both applications and a root `docker-compose.yml` for local integration.

## 19.1 Local services

| Service | Container | Host port |
|---|---|---:|
| Frontend (Nginx) | `furniture-frontend` | 3000 |
| Backend (Express) | `furniture-backend` | 5000 |
| MongoDB | `furniture-mongodb` | 27017 (loopback only) |

The backend container uses the Compose service DNS name `mongo` to reach MongoDB:

```text
mongodb://mongo:27017/furniture
```

The browser uses the published backend port:

```text
http://localhost:5000/api
```

## 19.2 Start containers

From the repository root:

```powershell
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

## 19.3 Logs and lifecycle

```powershell
docker compose logs -f
docker compose logs --tail=80 backend
docker compose logs --tail=50 frontend
docker compose logs --tail=30 mongo
docker compose down
```

Pressing `Ctrl+C` when following logs stops log streaming; it does not stop containers started in detached mode.

Do not use `docker compose down -v` unless the local MongoDB volume is intentionally being deleted.

## 19.4 Frontend Docker build

The frontend Dockerfile uses a multi-stage build:

1. Node.js installs dependencies and runs `npm run build`.
2. The generated `dist` files are copied into an Nginx image.

Nginx has an SPA fallback so nested React Router paths resolve to `index.html` when refreshed directly.

## 19.5 Backend Docker build

The backend Dockerfile installs production dependencies using the npm lockfile and starts the application using `npm start`. It listens on `0.0.0.0` and the runtime `PORT`.

## 19.6 Local/production separation

The local Compose MongoDB is a separate database from the existing production Atlas database. The Compose environment overrides `MONGO_URI` for the backend container so local tests do not accidentally use production data.

---

# 20. MongoDB Setup

## 20.1 Local MongoDB

Docker Compose starts a local MongoDB container and stores its data in a named volume (`furniture_mongo_data`). The local database starts independently of the Atlas database and may have no catalogue records initially.

A successful `/api/products` response with `count: 0` means that the API returned an empty product collection; it does not imply that the backend or MongoDB connection failed.

## 20.2 MongoDB Atlas

For cloud hosting:

1. Use the existing Atlas cluster and database where appropriate.
2. Create a dedicated database application user with the required least-privilege database role.
3. Configure Atlas network access for the backend host's outbound IP ranges.
4. Store the full connection URI as `MONGO_URI` in Render's environment settings.
5. Verify successful connection in the Render logs.
6. Keep backups and avoid destructive database operations during deployment.

The currently deployed backend log showed a successful connection to the existing Atlas cluster. Do not expose the full URI, username or password in logs or documentation.

---

# 21. Deployment Architecture

## 21.1 Current target architecture

```text
GitHub repository
   |
   +--------------------------+
   |                          |
   v                          v
Vercel                     Render
furnitureClient            furnitureServer
React + Vite               Express + Docker
                              |
                              v
                         MongoDB Atlas
```

The backend is deployed and has been reported live at:

```text
https://furniture-backend-9r76.onrender.com
```

The frontend deployment target is Vercel, with root directory `furnitureClient`.

## 21.2 Render backend settings

| Setting | Value |
|---|---|
| Service type | Web Service |
| Runtime | Docker |
| Root directory | `furnitureServer` |
| Dockerfile path | `./Dockerfile` |
| Region selected | Singapore |
| Health check path | `/` |
| Production database | Existing MongoDB Atlas database |

Environment variables are configured in Render, not committed to the repository. Render provides the runtime `PORT`; the server uses that variable.

The Render outbound ranges configured during the deployment process were reported as:

```text
74.220.52.0/24
74.220.60.0/24
```

Treat these as the ranges configured at that time. Verify the current outbound IP ranges in the Render service dashboard before changing Atlas network access; do not assume platform IP ranges are permanent.

## 21.3 Vercel frontend settings

| Setting | Value |
|---|---|
| Repository | `Furniture-Shop-Ecommerce-Website` |
| Branch | `main` |
| Root directory | `furnitureClient` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL` |

Production environment variable:

```env
VITE_API_URL=https://furniture-backend-9r76.onrender.com/api
```

Add a Vercel SPA rewrite so client-side routes such as `/Shop`, `/Cart` and `/Profile` resolve to `index.html` on direct navigation or refresh. The repository may use `furnitureClient/vercel.json` for this configuration.

## 21.4 CORS

The current server has used permissive CORS during development. Before production traffic, configure an explicit allowlist for the deployed Vercel origin and permitted local development origin. Verify whether authentication uses Authorization headers or cross-site cookies before setting credential options.

CORS is not authentication. Protected endpoints must continue to validate JWTs and roles.

---

# 22. Image and Asset Handling

The project has distinct frontend and backend asset locations.

## 22.1 Frontend imported assets

```text
furnitureClient/src/assets/images/
```

These are imported by React modules and processed by Vite during the build.

## 22.2 Frontend public assets

```text
furnitureClient/public/images/
├── categories/
│   ├── dining.jpg
│   └── living-room.jpg
└── products/
    ├── bookshelf.jpg
    ├── kingbed.avif
    ├── oak-lounge-chair-1.jpg
    ├── oak-lounge-chair-2.jpg
    └── table.jpg
```

A public image is addressed from the frontend root, for example:

```jsx
<img src="/images/products/bookshelf.jpg" alt="Bookshelf" />
```

In production, Vercel serves these files from the frontend domain.

## 22.3 Backend static images

```text
furnitureServer/images/products/table.jpg
```

Express serves the backend image directory under `/images` using an absolute path based on the server module directory. Example local URL:

```text
http://localhost:5000/images/products/table.jpg
```

## 22.4 Product image values

Product documents store image path strings in `images`. The current admin product form accepts text paths/URLs and sends JSON; it does not currently implement binary file uploads through Multer or a Cloudinary SDK.

For catalogue images intended to be served by the frontend, use a path such as:

```text
/images/products/oak-lounge-chair-1.jpg
```

and ensure the file exists in `furnitureClient/public/images/products`.

The Cart and ProductDetails pages have local `getImageUrl` helpers that preserve complete URLs and frontend-relative `/images/products/...` paths, and prefix a filename-only value with `/images/products/`.

Because a relative URL is resolved against the current origin, a frontend-relative image path points to Vercel when the frontend is deployed. Backend-hosted images should use the backend's absolute origin if they are referenced by the frontend.

## 22.5 Future file uploads

If admin file-upload support is implemented later, store uploaded files in persistent external object storage or an image CDN. Do not rely on an ephemeral container filesystem for production product images. Existing static assets can remain in the frontend and backend directories.

---

# 23. Business Rules

## Backend as source of truth

Never trust the frontend for product prices, stock, user identity, admin roles, payment success or order ownership.

## Price snapshots

If a product price changes after a customer places an order, the historical order should retain the price paid at the time of purchase.

## Order ownership

Customer order queries should include both the requested order ID and the authenticated user's ID.

## Inventory integrity

The backend rechecks stock during checkout, because stock may change after a product is added to the cart. Inventory updates should be conditional and transaction-aware.

## Cart ownership

Each cart belongs to an authenticated user and must not be returned to another user's session.

## Payment state

Do not set an order to paid based only on frontend state. The future payment integration must use server-side signature verification and provider webhooks or an equivalent trusted verification mechanism.

---

# 24. Security Requirements

## Password security

Use bcrypt hashes. Never store or return plain-text passwords.

## JWT secret

Keep `JWT_SECRET` in backend environment configuration only. Never expose it in React code, public assets or `VITE_` environment variables.

## Admin protection

Admin operations require a valid JWT and a server-side role check. Hiding an admin button or route in React is not sufficient.

## Database credentials

Use a dedicated database application user with limited database permissions. Keep credentials out of Git and logs. Restrict Atlas network access to necessary origins.

## CORS

Restrict production CORS to the real frontend origin(s). CORS does not replace authentication, authorization or CSRF protections where cookies are used.

## Input validation and abuse controls

Before public production traffic, review:

- Request validation and sanitization.
- Rate limiting for authentication and sensitive routes.
- Error responses that do not leak secrets or stack traces.
- Secure cookie settings if cookies are used.
- JWT expiry and rotation strategy.
- Database backups and restore procedure.
- Monitoring and structured logs.
- Payment webhook and signature verification when payment is introduced.

---

# 25. Frontend UX and Design Language

The visual language is a premium furniture-brand aesthetic.

Core tokens:

```text
Background: #f0ddbc
Dark accent: #411900
```

Common characteristics:

- Editorial typography and large display headings.
- Italic emphasis and uppercase micro-labels.
- Spacious layouts and large product imagery.
- Thin borders and understated controls.
- Soft opacity hierarchy.
- Underline-style links and subtle arrow interactions.
- Hover transitions and restrained rounded status markers.
- Responsive layouts and skeleton/loading states.

The interface is intended to feel more like an editorial furniture brand than a generic marketplace.

---

# 26. Animations and Visual Direction

GSAP and ScrollTrigger are part of the visual toolkit. Motion techniques include:

- Scroll-triggered reveals.
- Image reveal animations.
- Paragraph and text reveals.
- Smooth scrolling.
- Hover transitions.
- Product image transitions.
- Staggered motion.
- Cinematic section transitions.
- Interactive visual sections.

Animation should improve the experience without delaying product browsing, cart actions or checkout. Performance and reduced-motion accessibility should be considered.

---

# 27. Loading, Error and Empty States

The UI should handle explicit states rather than assume every API call succeeds:

```text
idle
loading
success
error
empty
```

Examples across commerce pages include:

- Loading skeletons.
- API error messages.
- Empty cart state.
- Empty order-history state.
- Authentication requirement before checkout.
- Invalid or expired token behavior.
- Product-not-found behavior.
- Out-of-stock messages.
- Refresh actions.
- Disabled form submission while a request is running.

---

# 28. Testing Strategy

Test both APIs and user-facing flows. Use Postman, Thunder Client or automated tests.

## 28.1 Customer end-to-end flow

```text
Register
  -> Login
  -> Browse products
  -> Search and filter
  -> Open product details
  -> Add to cart
  -> Change quantity
  -> Checkout
  -> Enter address
  -> Create order
  -> Verify stock decreases
  -> Verify cart clears
  -> Verify order appears in history
```

## 28.2 Authentication tests

| Scenario | Expected behavior |
|---|---|
| Wrong password | Reject |
| Nonexistent email | Reject |
| Duplicate registration | Reject |
| Missing token | 401 Unauthorized |
| Invalid/expired token | 401 Unauthorized |
| Regular user calls admin route | 403 Forbidden |
| Authorized admin calls admin route | Allowed |

## 28.3 Cart tests

- Add valid product: success.
- Add invalid product: reject.
- Add quantity above stock: reject.
- Update quantity above stock: reject.
- Remove item: success.
- Clear cart: cart becomes empty.
- User A must not read User B's cart.

## 28.4 Order tests

- Empty cart: reject.
- Missing/invalid address: reject.
- Insufficient stock: reject.
- Valid checkout: create order.
- Successful order: decrement stock and clear cart.
- Failed transaction: roll back order and inventory changes.
- Customer must not access another user's order.
- Frontend-supplied price must not override the database price.

## 28.5 Deployment smoke tests

- Backend health endpoint returns success.
- Product and category endpoints respond.
- Static frontend assets load.
- API requests use the deployed `/api` base URL.
- CORS allows only the intended origins.
- Login and profile work against production Atlas.
- Cart, checkout and order history work.
- Admin authorization is enforced by the backend.
- Product images load from their intended host.

---

# 29. Troubleshooting

## MongoDB authentication failure

Check:

- Database username and password.
- Database user permissions.
- Correct Atlas cluster and database name.
- Connection URI syntax.
- URL encoding for special characters in the password.
- Atlas network access configuration.

Do not paste the full connection URI into issue reports or chat logs.

## CORS error

Check the exact frontend origin, backend CORS allowlist and request headers. Confirm that `VITE_API_URL` points to the correct backend and includes `/api`.

Example local value:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart/rebuild the frontend after changing Vite environment variables because values are embedded at build time.

## 401 Not authorized

Check that the frontend sends:

```http
Authorization: Bearer <token>
```

Verify token existence, expiry and consistency of the JWT secret between the token issuer and verifier.

## Orders do not load

Check authentication, token persistence, the `/api/orders/my` endpoint, the Authorization header, the API helper and the backend query scope.

## Cart appears empty after login

Check provider order (`CartProvider` inside `AuthProvider`), token availability, cart loading after authentication initialization and the user-scoped backend query.

## Product images do not display

If a product stores:

```text
/images/products/chair.jpg
```

verify that `chair.jpg` exists under:

```text
furnitureClient/public/images/products/
```

If the image is backend-hosted, use a backend-origin URL. Do not store a Vite import variable in MongoDB; database image fields should contain stable paths or URLs.

## Checkout reports unavailable stock

This can be a legitimate server-side result if inventory changed after the item was added to the cart. Refresh the cart and retry with the updated quantity.

## React cascading-render warning

Inspect effects that synchronously set state before awaiting work. Prefer event-driven state updates or update state as asynchronous operations complete. Avoid effects that merely derive state that can be computed during render.

## React Effect and state-update warnings

When React reports that a synchronous state update inside an effect may cause cascading renders, inspect effects that call a function which immediately changes state before its first `await`. Prefer event-driven state changes, initialize state appropriately, and update state when asynchronous work completes. Do not use an effect merely to derive state that can be computed during render.

A stable asynchronous callback pattern for loading orders is:

```jsx
const loadOrders = useCallback(async () => {
  if (!token) return;

  try {
    const data = await getMyOrders(token);
    setOrders(data.orders || []);
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}, [token]);

useEffect(() => {
  if (!isAuthenticated || !token) return;
  loadOrders();
}, [isAuthenticated, token, loadOrders]);
```

The callback dependencies should remain complete and stable. Avoid patterns that set state synchronously in an effect when the same state can be initialized differently or updated by the actual event/async lifecycle.

## React Hook missing dependency warning

Use `useCallback` for a function that must be an effect dependency, and include the callback in the dependency array when appropriate. Keep callback dependencies complete and stable.

## Docker service diagnostics

```powershell
docker compose ps
docker compose logs --tail=80 backend
docker compose logs --tail=50 frontend
docker compose logs --tail=50 mongo
docker compose config --quiet
```

A MongoDB `healthy` container indicates the configured health check passes; inspect backend logs separately to confirm the application database connection.

---

# 30. Repository Structure

The actual repository layout uses separate frontend and backend folders:

```text
Furniture-Shop-Ecommerce-Website/
│
├── furnitureClient/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
│
├── furnitureServer/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── images/
│   ├── seed/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── docker-compose.yml
├── .gitignore
├── README.md
└── PROJECT_DOCUMENTATION.md
```

This layout is a guide to the current architecture. Do not rename folders merely to match generic examples that use `frontend` and `server`.

---

# 31. Development Guidelines

## Centralize API requests

Use `furnitureClient/src/services/api.js` for shared API request logic rather than scattering duplicate request handling through components.

## Keep business logic on the backend

For checkout, the browser submits the shipping information and the backend retrieves the cart, verifies stock, calculates totals, creates the order and updates inventory.

## Separate state responsibilities

- AuthContext: authentication and current-user state.
- CartContext: cart state and cart operations.
- Local component state: search text, open/closed menus, active tabs, form values and temporary UI state.

## Do not mix unrelated stages

Complete and verify product, cart, order and inventory behavior before adding payment processing. Payment requires server-side provider verification.

## Preserve the visual system

Use the current warm beige and deep brown tokens unless there is a deliberate design change:

```text
#f0ddbc
#411900
```

## Avoid unnecessary project restructuring

Keep the actual `furnitureClient` and `furnitureServer` directories. Adapt hosting configuration to these paths rather than moving working code without a reason.

---

# 32. Future Stages and Product Vision

## 32.1 Payment integration

Planned capabilities:

- Payment gateway integration.
- Backend payment-order creation.
- Card and UPI payment support.
- Payment verification.
- Webhook handling.
- Payment-failure handling.
- Refund state.
- Order payment status updated only after trusted server-side verification.

A provider such as Razorpay may be evaluated for an Indian deployment, but no payment provider should be described as integrated until implementation and verification are complete.

Target flow:

```text
Checkout
  -> Backend creates payment order
  -> Payment provider
  -> Customer completes payment
  -> Provider reports result
  -> Backend verifies signature / webhook
  -> Order payment state updated
```

## 32.2 Admin dashboard

Potential expansion:

- Dashboard statistics.
- Product creation, editing and deletion.
- Category management.
- Order management and status updates.
- Customer management.
- Inventory management.
- Featured-product controls.
- Enquiry management.

## 32.3 Wishlist

- Add to wishlist.
- Remove from wishlist.
- Wishlist page.

## 32.4 Reviews

- Product ratings.
- Written reviews.
- Review moderation and validation.

## 32.5 Advanced filters

- Category.
- Price.
- Material.
- Color.
- Availability.

## 32.6 Product dimensions and specification

Potential fields include width, height, depth, weight and material details.

## 32.7 Interactive product viewer

Three.js/WebGL may support 360-degree or interactive furniture previews.

## 32.8 3D furniture configurator

The longer-term concept is a modular builder:

```text
Furniture Configurator
       |
       v
Choose base
       |
       v
Choose legs
       |
       v
Choose back
       |
       v
Choose arms
       |
       v
Choose seat
       |
       v
Choose wood type and quality
       |
       v
Choose color / finish
       |
       v
Interactive 3D preview
       |
       v
Rotate / zoom / modify
       |
       v
Calculate price
       |
       v
Add configured product to cart
```

Potential technologies include Three.js, React Three Fiber, Drei, GLTF/GLB models, WebGL and modular product-configuration data.

## 32.9 Craftsmanship experience

The Craftsmanship page can communicate the making process:

```text
Raw wood -> Selection -> Crafting -> Sanding -> Finishing -> Quality check -> Finished furniture
```

GSAP and image-reveal animations can support this editorial story.

## 32.10 Journal / content system

Potential articles:

- How to choose the right sofa.
- Solid wood vs engineered wood.
- How to maintain wooden furniture.
- Ways to style a minimal bedroom.
- Understanding furniture dimensions.

This may later become a CMS-backed journal rather than static frontend content.

---

# 33. Stage Completion Checklist

The following reflects the supplied project status notes. A checked foundation does not mean the feature has undergone a complete production audit.

## Stage 1 - Planning

- [x] Requirements and user journey defined.
- [x] Admin journey defined.
- [x] Feature planning completed.

## Stage 2 - Frontend foundation

- [x] Frontend page structure.
- [x] Furniture visual design.
- [x] Product UI.
- [x] Cart and checkout UI foundations.
- [x] Account/admin UI foundations.

## Stage 3 - Backend and catalogue APIs

- [x] Node and Express foundation.
- [x] MongoDB and Mongoose connection.
- [x] Product and category models.
- [x] Product and category API foundations.

## Stage 4 - Frontend/API integration

- [x] React-to-backend integration.
- [x] Dynamic products and categories.
- [x] Search, filtering and sorting foundations.

## Stage 5 - Authentication

- [x] User model.
- [x] Registration and login foundations.
- [x] Password hashing.
- [x] JWT.
- [x] Profile endpoint.
- [x] Protected route and admin middleware foundations.

## Stage 6 - Cart, orders and inventory

- [x] Cart model and API.
- [x] CartContext.
- [x] Persistent user cart.
- [x] Stock checks.
- [x] Checkout integration.
- [x] Order model and order creation.
- [x] Inventory decrement foundation.
- [x] Order history and status foundations.

## Stage 7 - Payment

- [ ] Payment gateway.
- [ ] Payment verification.
- [ ] Webhooks.
- [ ] Verified paid-order state.
- [ ] Refund handling.

## Production readiness

- [x] Dockerfiles and Docker Compose added.
- [x] Local frontend/backend/MongoDB containers started and smoke-tested.
- [x] Backend deployed to Render.
- [x] Production backend connected to MongoDB Atlas.
- [ ] Frontend deployed to Vercel.
- [ ] Production CORS allowlist finalized.
- [ ] Customer and admin flows verified on deployed frontend.
- [ ] Comprehensive automated test suite.
- [ ] Monitoring, backups and full production hardening.

---

# 34. Performance Considerations

As the catalogue grows, product loading should move from fetching every product at once to server-side pagination and filtering.

Potential API query patterns:

```http
GET /api/products?page=1&limit=20
GET /api/products?category=living-room
GET /api/products?search=chair
GET /api/products?sort=price-low
```

Other improvements:

- Database indexes for common queries.
- Server-side search and filtering.
- Image optimization and CDN delivery.
- Lazy loading.
- Route-level code splitting.
- Caching where safe.
- Monitoring API response times.
- Avoiding unnecessary React renders.
- Optimizing 3D assets and animation workloads.

---

# 35. License and Project Notes

## License

A project license has not been selected in this documentation. Add the chosen license file and update the repository only after deciding which license applies. Do not claim MIT or another license without actually selecting it.

## Project notes

- This documentation summarizes the supplied project notes and the deployment configuration established during the project work.
- Exact filenames or additional components can evolve as the codebase changes.
- The current repository's actual folder names are `furnitureClient` and `furnitureServer`.
- The seed/configurator work is separate from the deployment setup; this document does not assume that a seed operation populates the main product catalogue.
- Payment processing remains a future stage until a provider is integrated and server-side verification is implemented.
- Verify current platform settings and deployed behavior rather than assuming a historical configuration remains unchanged.

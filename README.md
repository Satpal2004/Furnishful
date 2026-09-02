# Furniture Shop — Full-Stack E-Commerce Platform

A modern, full-stack furniture e-commerce application built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB + Mongoose** on the backend.

The project is being developed as a production-oriented furniture storefront rather than a static UI. It combines a visual, editorial-style furniture experience with real product data, categories, authentication, persistent carts, checkout, orders, and inventory management.

The project roadmap follows a feature-by-feature approach:

```text
Planning / UI
     ↓
Frontend structure
     ↓
Node + Express + MongoDB
     ↓
Product + Category APIs
     ↓
React ↔ API integration
     ↓
Authentication
     ↓
Cart + Orders + Inventory
     ↓
Payment integration
     ↓
Admin + advanced commerce features
     ↓
Testing + Security + Deployment
```

> **Current implementation status:** Stages 1–6 have been implemented progressively. Product/category APIs, frontend API integration, authentication, cart, checkout/order creation, order history, and inventory deduction are the main completed foundations. Payment gateway integration is intentionally a later stage.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Goals](#goals)
3. [Current Feature Set](#current-feature-set)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Development Stages](#project-development-stages)
7. [Frontend Architecture](#frontend-architecture)
8. [Backend Architecture](#backend-architecture)
9. [Database Architecture](#database-architecture)
10. [Product Model](#product-model)
11. [Category Model](#category-model)
12. [User Model](#user-model)
13. [Cart Model](#cart-model)
14. [Order Model](#order-model)
15. [Authentication System](#authentication-system)
16. [Product and Category APIs](#product-and-category-apis)
17. [Cart System](#cart-system)
18. [Order and Checkout System](#order-and-checkout-system)
19. [Inventory Management](#inventory-management)
20. [Frontend API Service](#frontend-api-service)
21. [AuthContext](#authcontext)
22. [CartContext](#cartcontext)
23. [Shop / Product Data Flow](#shop--product-data-flow)
24. [Checkout Page](#checkout-page)
25. [Orders Page](#orders-page)
26. [Admin Authorization Foundation](#admin-authorization-foundation)
27. [Routing and Protected Routes](#routing-and-protected-routes)
28. [Environment Variables](#environment-variables)
29. [Installation and Setup](#installation-and-setup)
30. [MongoDB Setup](#mongodb-setup)
31. [Running the Project](#running-the-project)
32. [API Testing](#api-testing)
33. [Expected API Responses](#expected-api-responses)
34. [Important Business Rules](#important-business-rules)
35. [Security](#security)
36. [Frontend UX and Design Language](#frontend-ux-and-design-language)
37. [Animations and Visual Direction](#animations-and-visual-direction)
38. [Error Handling and Loading States](#error-handling-and-loading-states)
39. [Common Problems and Troubleshooting](#common-problems-and-troubleshooting)
40. [Recommended Folder Structure](#recommended-folder-structure)
41. [Development Guidelines](#development-guidelines)
42. [Future Stages](#future-stages)
43. [Stage Completion Checklist](#stage-completion-checklist)
44. [Project Status](#project-status)

---

# Project Overview

This project is a furniture-focused e-commerce website designed around a premium, editorial visual experience while retaining the core functionality expected from a real online store.

The customer side is intended to support:

- Browsing furniture products
- Browsing categories
- Search
- Product filtering
- Product sorting
- Product details
- Add to cart
- Quantity changes
- Cart persistence for authenticated users
- Checkout
- Shipping information
- Order creation
- Order history
- Order status tracking
- Account/profile functionality

The administrative side is intended to support:

- Dashboard
- Product management
- Category management
- Order management
- Customer management
- Inventory management
- Admin-only access control
- Enquiry/contact management

The project is also designed to eventually support more advanced furniture-specific features such as interactive 3D product views and a fully customizable furniture builder using Three.js/WebGL.

---

# Goals

The main goal is to create a complete furniture commerce platform where the frontend is not dependent on hardcoded mock data.

The application is structured so that:

```text
React UI
   ↓
API Service
   ↓
Express Routes
   ↓
Controllers
   ↓
Mongoose
   ↓
MongoDB
```

For commerce features, the server remains the source of truth for sensitive business logic such as:

- Authentication
- Authorization
- Product data
- Cart ownership
- Stock availability
- Order totals
- Inventory changes
- Payment state

This makes the application easier to extend toward a production deployment.

---

# Current Feature Set

## Customer features currently implemented/founded

### Product catalogue

- Products stored in MongoDB
- Product API
- Category API
- Product/category relationship through MongoDB ObjectId references
- Product images array
- Price
- Description
- Material
- Dimensions
- Colors
- Stock quantity
- Featured flag
- Created/updated timestamps

### Shop experience

- Dynamic product loading
- Dynamic category loading
- Product search
- Search by product name
- Search by material
- Search by description
- Category filtering
- Price low → high sorting
- Price high → low sorting
- Name sorting
- Featured/default ordering

### Authentication

- Registration
- Login
- Logout
- Password hashing using bcrypt
- JWT authentication
- Persistent authentication token
- Profile endpoint
- Protected routes
- User/admin roles
- Admin authorization middleware

### Cart

- Persistent cart for authenticated users
- Add product
- Increase/decrease quantity
- Direct quantity update
- Remove item
- Clear cart
- Product population inside cart
- Stock validation before adding/updating
- Cart count
- Cart subtotal

### Checkout

- Real cart data instead of hardcoded items
- Authenticated checkout
- Customer/contact form
- Shipping address
- Delivery method UI
- Order summary
- Real subtotal
- Order creation API
- Empty-cart protection
- Loading state
- Error state
- Order success state

### Orders

- Order creation
- User-owned orders
- User order history
- Order item snapshots
- Subtotal
- Shipping cost
- Total
- Payment status
- Order status
- Shipping address snapshot
- Product images in order history
- Order date
- Order status timeline
- Order details expansion
- Refresh orders
- Empty order state
- Error state
- Loading/skeleton state

### Inventory

- Product stock stored in MongoDB
- Stock checked when adding to cart
- Stock checked when updating cart quantity
- Stock checked during checkout
- Inventory automatically decremented when an order is created
- Atomic stock decrement condition prevents stock from going below the purchased quantity
- Order creation and stock changes are designed as a transaction

### Admin foundation

- User roles: `user` and `admin`
- Admin-only middleware
- Admin-protected order endpoint
- Admin order status update endpoint
- Admin route protection foundation for the React application

---

# Technology Stack

## Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Lucide React
- JavaScript / JSX
- GSAP
- GSAP ScrollTrigger
- Three.js / React Three Fiber / Drei for planned interactive 3D experiences

## Backend

- Node.js
- Express.js
- Mongoose
- MongoDB
- dotenv
- CORS
- bcryptjs
- jsonwebtoken

## Development tools

- VS Code
- npm
- Postman / Thunder Client
- MongoDB Atlas and/or MongoDB Compass
- Git / GitHub

---

# Application Architecture

The application uses separate frontend and backend responsibilities.

```text
                         CUSTOMER
                            │
                            ▼
                    React / Vite App
                            │
                  ┌─────────┴─────────┐
                  │                   │
               Contexts            API Service
             Auth / Cart                │
                  │                     │
                  └─────────┬───────────┘
                            │
                            ▼
                    Node + Express API
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
     Controllers          Middleware         Routes
         │                  │                  │
         └──────────────────┼──────────────────┘
                            │
                            ▼
                         Mongoose
                            │
                            ▼
                          MongoDB
```

Commerce flow:

```text
Product
   ↓
Cart
   ↓
Checkout
   ↓
Stock validation
   ↓
Order creation
   ↓
Inventory deduction
   ↓
Cart cleared
   ↓
Order history
```

---

# Project Development Stages

## Stage 1 — Planning and website definition

Defined the customer and administration flows, pages, major data entities, and long-term commerce features.

Main customer journey:

```text
Home
  ↓
Shop
  ↓
Product Details
  ↓
Cart
  ↓
Checkout
  ↓
Payment
  ↓
Order History
```

Main admin areas:

```text
Dashboard
├── Products
├── Categories
├── Orders
├── Users
├── Inventory
└── Reviews / enquiries / future features
```

---

## Stage 2 — Frontend and UI/UX

The project established a visual furniture-brand direction with reusable React pages/components and an editorial interface.

Important UI areas include:

- Navbar
- Hero sections
- Product grids
- Product cards
- Shop filters
- Search
- Product details
- Cart
- Checkout
- Login
- Register
- Profile
- Orders
- Footer
- Admin dashboard
- Category management
- Product management
- Customer management
- Enquiries

The project uses a visual language based around:

```text
Background: #f0ddbc
Text / dark accent: #411900
```

---

## Stage 3 — Node + Express + MongoDB + Product API + Category API

Implemented the backend foundation.

### Backend structure

```text
server/
├── config/
│   └── db.js
├── controllers/
│   ├── productController.js
│   └── categoryController.js
├── models/
│   ├── Product.js
│   └── Category.js
├── routes/
│   ├── productRoutes.js
│   └── categoryRoutes.js
├── .env
├── .gitignore
├── package.json
└── server.js
```

### Product API

```text
GET     /api/products
GET     /api/products/:id
POST    /api/products
PUT     /api/products/:id
DELETE  /api/products/:id
```

### Category API

```text
GET     /api/categories
GET     /api/categories/:id
POST    /api/categories
PUT     /api/categories/:id
DELETE  /api/categories/:id
```

MongoDB is accessed using Mongoose.

---

## Stage 4 — React → API integration

The frontend was moved away from hardcoded product arrays and connected to the real backend.

An API service was introduced:

```text
src/services/api.js
```

Responsibilities include:

- Fetch products
- Fetch individual product
- Fetch categories
- Handle HTTP errors
- Centralize the base API URL

The Shop page now follows:

```text
Shop.jsx
   ↓
getProducts()
   ↓
GET /api/products
   ↓
Express
   ↓
MongoDB
   ↓
products
   ↓
ProductGrid / ProductCard
```

Category filters are populated from MongoDB instead of a hardcoded category list.

Search and filtering are performed against the loaded product dataset.

---

## Stage 5 — Authentication

Authentication was implemented with:

- User model
- bcrypt password hashing
- JWT access tokens
- Register endpoint
- Login endpoint
- Profile endpoint
- Authentication middleware
- Admin middleware
- React AuthContext
- ProtectedRoute
- AdminRoute

### Auth API

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
```

### Authentication flow

```text
Register
   ↓
Password hashed with bcrypt
   ↓
User stored in MongoDB
   ↓
JWT generated
   ↓
Frontend stores token
```

Login:

```text
Login form
   ↓
POST /api/auth/login
   ↓
Find user
   ↓
Compare bcrypt password
   ↓
Generate JWT
   ↓
React AuthContext
```

Protected request:

```text
Authorization: Bearer <token>
```

The backend verifies the token before allowing access.

Admin access additionally checks:

```text
req.user.role === "admin"
```

---

## Stage 6 — Cart + Orders + Inventory

Stage 6 converted the site into an actual commerce workflow.

### Cart

```text
POST   /api/cart
GET    /api/cart
PUT    /api/cart/:productId
DELETE /api/cart/:productId
DELETE /api/cart
```

### Orders

Customer:

```text
POST /api/orders
GET  /api/orders/my
GET  /api/orders/my/:id
```

Admin:

```text
GET   /api/orders
PATCH /api/orders/:id/status
```

### Checkout flow

```text
Cart
 ↓
Checkout
 ↓
Shipping address
 ↓
POST /api/orders
 ↓
Backend loads real cart
 ↓
Backend loads real product records
 ↓
Backend validates stock
 ↓
Backend calculates item subtotals
 ↓
Inventory is decremented
 ↓
Order is stored
 ↓
Cart is cleared
 ↓
Order confirmation
```

---

# Frontend Architecture

A recommended structure for the frontend is:

```text
src/
├── assets/
│   ├── images/
│   └── ...
│
├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── ProductCard.jsx
│   ├── ProductGrid.jsx
│   ├── ProtectedRoute.jsx
│   ├── AdminRoute.jsx
│   └── ...
│
├── pages/
│   ├── Home.jsx
│   ├── Shop.jsx
│   ├── ProductDetails.jsx
│   ├── Cart.jsx
│   ├── Checkout.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Profile.jsx
│   ├── Orders.jsx
│   ├── OrderDetails.jsx
│   ├── About.jsx
│   ├── Craftsmanship.jsx
│   ├── ContactUs.jsx
│   └── ...
│
├── context/
│   ├── AuthContext.jsx
│   └── CartContext.jsx
│
├── services/
│   └── api.js
│
├── hooks/
│   └── ...
│
├── layouts/
│   └── MainLayout.jsx
│
├── App.jsx
└── main.jsx
```

Your existing project may contain additional components/pages depending on the current branch. The structure above represents the intended architecture for the completed feature set.

---

# Backend Architecture

```text
server/
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   ├── categoryController.js
│   ├── cartController.js
│   ├── orderController.js
│   └── future controllers...
│
├── middleware/
│   ├── authMiddleware.js
│   └── adminMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Category.js
│   ├── Cart.js
│   └── Order.js
│
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── categoryRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

Responsibilities are separated so that route definitions remain small and business logic stays inside controllers.

---

# Database Architecture

Current core MongoDB collections/models:

```text
users
categories
products
carts
orders
```

Relationships:

```text
Category
   │
   └── Product.category

User
   ├── Cart.user
   └── Order.user

Product
   ├── Cart.items.product
   └── Order.items.product
```

Mongoose `ObjectId` references are used for relationships.

---

# Product Model

The Product model supports the furniture-specific data required by the application.

```js
{
  name,
  slug,
  description,
  price,
  images: [],
  category,
  material,
  dimensions: {
    width,
    height,
    depth
  },
  colors: [],
  stock,
  featured,
  createdAt,
  updatedAt
}
```

### Field details

| Field | Type | Purpose |
|---|---|---|
| `name` | String | Product name |
| `slug` | String | URL-friendly unique identifier |
| `description` | String | Detailed product description |
| `price` | Number | Current selling price |
| `images` | String[] | Product image paths/URLs |
| `category` | ObjectId | Reference to Category |
| `material` | String | Furniture material |
| `dimensions.width` | Number | Width |
| `dimensions.height` | Number | Height |
| `dimensions.depth` | Number | Depth |
| `colors` | String[] | Available colors |
| `stock` | Number | Available inventory |
| `featured` | Boolean | Featured product flag |

---

# Category Model

```js
{
  name,
  slug,
  description,
  image,
  featured,
  createdAt,
  updatedAt
}
```

The default furniture category structure has included:

```text
Living Room
Bedroom
Dining
Office
Decor
```

The system is extensible for additional categories such as outdoor furniture, storage, lighting, tables, sofas, and chairs.

---

# User Model

```js
{
  name,
  email,
  password,
  role,
  addresses: [],
  createdAt,
  updatedAt
}
```

Roles:

```text
user
admin
```

Passwords are never stored as plain text.

---

# Cart Model

```js
{
  user,
  items: [
    {
      product,
      quantity
    }
  ],
  createdAt,
  updatedAt
}
```

There is one persistent cart per authenticated user.

The product information is populated when returning cart data to the frontend.

---

# Order Model

Order data is intentionally stored as a snapshot so historical orders remain accurate even if the product changes later.

```js
{
  user,
  items: [
    {
      product,
      name,
      image,
      price,
      quantity,
      subtotal
    }
  ],
  shippingAddress: {
    fullName,
    phone,
    addressLine,
    city,
    state,
    postalCode,
    country
  },
  subtotal,
  shippingCost,
  total,
  paymentStatus,
  orderStatus,
  createdAt,
  updatedAt
}
```

### Payment statuses

```text
pending
paid
failed
refunded
```

### Order statuses

```text
pending
confirmed
processing
shipped
delivered
cancelled
```

---

# Authentication System

Authentication is JWT-based.

## Registration

```http
POST /api/auth/register
Content-Type: application/json
```

Example body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

The server:

1. Validates required fields.
2. Checks whether the email already exists.
3. Hashes the password with bcrypt.
4. Creates the MongoDB user.
5. Generates a JWT.
6. Returns safe user information and the token.

The plain password is never returned.

---

## Login

```http
POST /api/auth/login
Content-Type: application/json
```

Example:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

The server verifies the bcrypt hash and generates a JWT on success.

---

## Profile

```http
GET /api/auth/profile
Authorization: Bearer YOUR_TOKEN
```

The backend verifies the token and returns the authenticated user's profile without the password field.

---

# Product and Category APIs

## Products

### Get all products

```http
GET /api/products
```

Returns:

```json
{
  "success": true,
  "count": 1,
  "products": []
}
```

### Get a product

```http
GET /api/products/:id
```

### Create product

```http
POST /api/products
Content-Type: application/json
```

### Update product

```http
PUT /api/products/:id
Content-Type: application/json
```

### Delete product

```http
DELETE /api/products/:id
```

---

## Categories

### Get categories

```http
GET /api/categories
```

### Get a category

```http
GET /api/categories/:id
```

### Create category

```http
POST /api/categories
```

### Update category

```http
PUT /api/categories/:id
```

### Delete category

```http
DELETE /api/categories/:id
```

---

# Cart System

All cart endpoints require authentication.

## Get cart

```http
GET /api/cart
Authorization: Bearer YOUR_TOKEN
```

If a user has no cart yet, the server creates an empty cart for that user.

## Add item

```http
POST /api/cart
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

```json
{
  "productId": "PRODUCT_ID",
  "quantity": 2
}
```

The server verifies:

- Product ID is valid
- Product exists
- Quantity is a positive integer
- Available stock is sufficient
- Existing cart quantity + requested quantity does not exceed stock

## Update quantity

```http
PUT /api/cart/PRODUCT_ID
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

```json
{
  "quantity": 3
}
```

## Remove item

```http
DELETE /api/cart/PRODUCT_ID
Authorization: Bearer YOUR_TOKEN
```

## Clear cart

```http
DELETE /api/cart
Authorization: Bearer YOUR_TOKEN
```

---

# Order and Checkout System

## Create order

```http
POST /api/orders
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

Example body:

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

The server does not trust frontend product prices or stock.

Instead, it retrieves the cart and current product records from MongoDB and calculates the order itself.

### Order creation sequence

```text
Authenticated user
       ↓
Load cart
       ↓
Verify cart is not empty
       ↓
Load each product
       ↓
Validate stock
       ↓
Calculate item subtotal
       ↓
Calculate subtotal
       ↓
Calculate shipping
       ↓
Create order snapshot
       ↓
Reduce inventory
       ↓
Clear cart
       ↓
Commit transaction
```

If an operation fails during the transactional process, the transaction can be rolled back.

---

## Get customer orders

```http
GET /api/orders/my
Authorization: Bearer YOUR_TOKEN
```

Only the authenticated user's orders are returned.

## Get customer order by ID

```http
GET /api/orders/my/:id
Authorization: Bearer YOUR_TOKEN
```

The query is scoped to both:

```text
Order ID + authenticated user ID
```

This prevents a customer from accessing another customer's order through the customer endpoint.

---

# Inventory Management

Inventory is tied directly to Product documents.

Example:

```text
Product stock = 10
```

Customer purchases:

```text
Quantity = 2
```

After successful order creation:

```text
Stock = 8
```

The backend also checks stock when adding/updating cart quantities.

The checkout process performs an additional validation because cart data can become stale between the time the product is added and the time the order is placed.

An atomic update condition is used conceptually like:

```text
Find product where stock >= requested quantity
              ↓
Decrease stock by requested quantity
```

This avoids blindly subtracting inventory and allows concurrent checkout attempts to be handled more safely.

---

# Frontend API Service

API requests are centralized in:

```text
src/services/api.js
```

The API base URL is read from Vite environment variables:

```js
const API_URL = import.meta.env.VITE_API_URL;
```

Representative functions include:

```js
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

Each API helper checks `response.ok`, parses JSON, and throws a meaningful error when the backend reports a failure.

---

# AuthContext

`AuthContext` provides global authentication state to the React application.

Typical exposed values:

```js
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

Responsibilities:

- Read saved token from localStorage
- Validate the session using `/api/auth/profile`
- Store current user
- Login
- Register
- Logout
- Expose role information to the UI

The pattern is:

```text
localStorage token
       ↓
AuthContext
       ↓
GET /api/auth/profile
       ↓
Current user
```

---

# CartContext

`CartContext` provides global cart state so multiple parts of the application can use the same cart.

Typical exposed values:

```js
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

The CartContext is placed inside `AuthProvider` because cart operations depend on the authenticated user's token.

Recommended provider order:

```jsx
<AuthProvider>
  <CartProvider>
    <App />
  </CartProvider>
</AuthProvider>
```

This allows:

```text
Navbar → cart count
ProductCard → add item
Cart → update/remove/clear
Checkout → cart summary
```

all to use the same cart state.

---

# Shop / Product Data Flow

The Shop page no longer depends on a hardcoded product array.

```text
Shop.jsx
   ↓
getProducts()
   ↓
GET /api/products
   ↓
MongoDB
   ↓
Products
   ↓
set products state
   ↓
Search / category / sorting
   ↓
ProductCard
```

Category filtering is generated from the category API:

```text
GET /api/categories
   ↓
Category buttons
   ↓
Selected category
   ↓
Filter products
```

Search considers:

```text
name
material
description
```

---

# Checkout Page

The checkout implementation was specifically redesigned to eliminate the original hardcoded mock cart.

Instead of:

```js
const cartItems = [
  ...hardcoded items...
];
```

checkout uses:

```js
const {
  items,
  subtotal,
  ...
} = useCart();
```

The page now handles:

- Authentication requirement
- Real cart items
- Real product names/images/prices
- Customer information
- Delivery address
- Delivery method display
- Payment-method UI foundation
- Order submission
- API errors
- Empty cart
- Loading states
- Success state
- Order ID display
- Link to order history

### Current Stage 6 payment behavior

Online card/UPI gateway processing is not yet implemented.

Cash on Delivery is represented as a Stage 6 checkout option while payment-gateway integration is deferred to the payment stage.

This prevents the frontend from pretending an online payment has succeeded before the backend can actually verify it.

---

# Orders Page

The customer Orders page was designed to show more than a simple list.

Each order can display:

- Order number/index
- MongoDB order ID
- Order date
- Total
- Number of items
- Product image previews
- Product names
- Payment status
- Order status
- Delivery-status timeline
- Expandable order details
- Item-level quantities
- Item-level subtotal
- Delivery address
- Subtotal
- Delivery fee
- Refresh action

Order status timeline:

```text
Placed
  ↓
Confirmed
  ↓
Processing
  ↓
Shipped
  ↓
Delivered
```

Cancelled orders use a separate cancelled state.

The page also supports:

```text
Loading
Empty state
Error state
Refresh
```

---

# Admin Authorization Foundation

The backend has two middleware concepts.

## Authentication middleware

```text
protect
```

Checks the `Authorization: Bearer <token>` header and verifies the JWT.

## Admin middleware

```text
adminOnly
```

Checks that the authenticated user's role is:

```text
admin
```

Typical usage:

```js
router.get(
  "/",
  protect,
  adminOnly,
  controller
);
```

This is more secure than relying only on the frontend because backend authorization cannot be bypassed simply by manipulating React routes.

---

# Routing and Protected Routes

The frontend uses React Router.

A standard customer protected route is:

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

An admin route is:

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

The frontend protects the user experience, while the backend protects the actual data and operations.

---

# Environment Variables

## Backend `.env`

Create:

```text
server/.env
```

Example:

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/furniture_shop
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

## Frontend `.env`

Create:

```text
frontend/.env
```

or in the root of the Vite frontend, depending on project layout:

```env
VITE_API_URL=http://localhost:5000/api
```

### Never commit secrets

Backend `.env` and local frontend environment files containing secrets should be excluded from Git.

Recommended `.gitignore` entries:

```gitignore
node_modules
.env
.env.local
```

---

# Installation and Setup

## Prerequisites

Install:

- Node.js
- npm
- MongoDB Atlas account or MongoDB server
- Git

Verify Node and npm:

```bash
node -v
npm -v
```

---

## Clone repository

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_PROJECT
```

If frontend and backend are separate folders:

```text
project/
├── frontend/
└── server/
```

---

## Install frontend dependencies

```bash
cd frontend
npm install
```

Typical frontend dependencies for the project include:

```bash
npm install react react-dom react-router-dom lucide-react
```

Install the project's existing dependency list from `package.json` rather than reinstalling packages manually when a lockfile is present.

---

## Install backend dependencies

```bash
cd ../server
npm install
```

Core backend packages:

```bash
npm install express mongoose dotenv cors bcryptjs jsonwebtoken
```

Development dependency:

```bash
npm install -D nodemon
```

---

# MongoDB Setup

## MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Allow your development IP address in network access.
4. Copy the application connection string.
5. Put it into `server/.env` as `MONGO_URI`.

Example:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/furniture_shop
```

The application creates/uses collections through Mongoose models.

Expected collections after working with the project:

```text
users
categories
products
carts
orders
```

---

# Running the Project

## Start backend

From `server`:

```bash
npm run dev
```

Expected development server:

```text
Server running on http://localhost:5000
MongoDB connected: ...
```

## Start frontend

From the React/Vite frontend directory:

```bash
npm run dev
```

Vite usually serves the development frontend at a localhost URL such as:

```text
http://localhost:5173
```

The exact port can vary if another process is using it.

---

# API Testing

Before connecting a feature to the frontend, test its backend API independently.

Recommended tools:

- Postman
- Thunder Client
- Insomnia

## Recommended testing sequence

### 1. Health check

```http
GET http://localhost:5000/
```

Expected:

```json
{
  "success": true,
  "message": "Furniture Shop API is running"
}
```

### 2. Categories

Create a category:

```http
POST /api/categories
```

Example:

```json
{
  "name": "Living Room",
  "slug": "living-room",
  "description": "Furniture for living spaces.",
  "image": "/images/categories/living-room.jpg",
  "featured": true
}
```

### 3. Products

Create a product using the category `_id`.

Example:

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
  "colors": [
    "Natural Oak",
    "Walnut"
  ],
  "stock": 12,
  "featured": true
}
```

### 4. Register

```http
POST /api/auth/register
```

### 5. Login

```http
POST /api/auth/login
```

Copy the returned JWT.

### 6. Cart

Use:

```http
POST /api/cart
GET /api/cart
PUT /api/cart/:productId
DELETE /api/cart/:productId
```

with:

```text
Authorization: Bearer YOUR_TOKEN
```

### 7. Checkout

Use:

```http
POST /api/orders
```

with the authenticated token and shipping address.

### 8. Order history

```http
GET /api/orders/my
```

---

# Expected API Responses

The backend generally follows a consistent response pattern.

Success:

```json
{
  "success": true,
  "message": "...",
  "data": "..."
}
```

Collection examples typically contain:

```json
{
  "success": true,
  "count": 10,
  "products": []
}
```

Error example:

```json
{
  "success": false,
  "message": "Product not found"
}
```

This lets the React API layer show meaningful error messages instead of treating every response as successful.

---

# Important Business Rules

## 1. Backend is the source of truth

Never trust the frontend for:

- Price
- Stock
- User identity
- Admin role
- Payment success
- Order ownership

---

## 2. Product price is snapshotted into orders

Example:

```text
Today:
Chair = ₹24,999

Customer orders

Tomorrow:
Chair = ₹29,999
```

The old order should remain:

```text
₹24,999
```

Therefore order items store their own `price` and `subtotal` values.

---

## 3. Order ownership

Customer order queries should be scoped by the authenticated user.

Conceptually:

```text
find order where:
    order._id === requestedId
    AND
    order.user === loggedInUser
```

---

## 4. Inventory cannot be trusted from React

Even if a product card says:

```text
stock = 10
```

the backend checks the current MongoDB product record before adding/updating the cart and again during checkout.

---

## 5. Cart belongs to authenticated user

Each cart is linked by:

```text
Cart.user → User._id
```

This prevents one user's cart from being returned to another user.

---

## 6. Online payment is not yet treated as successful

At the current stage, online payment gateway verification is intentionally not implemented.

Never mark an order as paid just because the frontend says:

```text
payment successful
```

The eventual payment implementation must verify the payment server-side.

---

# Security

The project already incorporates several important security foundations.

## Password security

Passwords are hashed with bcrypt.

Do not store:

```json
{
  "password": "password123"
}
```

Store only a bcrypt hash.

---

## JWT secret

Keep `JWT_SECRET` only in environment variables.

Do not commit it to GitHub.

---

## Admin protection

Admin endpoints require both:

```text
Valid JWT
      +
role === admin
```

---

## Sensitive data

Never place secrets in:

- React source code
- Public assets
- Git repository
- MongoDB documents unnecessarily
- Browser-visible source files

---

## CORS

The Express backend uses CORS so the local Vite frontend can communicate with it during development.

For production, CORS should be restricted to the actual frontend origin rather than left completely open.

---

# Frontend UX and Design Language

The website follows a premium furniture-brand aesthetic.

Core visual tokens used repeatedly:

```text
Background: #f0ddbc
Dark accent: #411900
```

Common UI characteristics:

- Thin borders
- Editorial typography
- Large display headings
- Italic emphasis
- Uppercase micro-labels
- Spacious layouts
- Minimal controls
- Soft opacity hierarchy
- Large product imagery
- Subtle hover interactions
- Underline-style links
- Arrow-up-right interaction icon
- Rounded status markers
- Skeleton/loading states

The design is intentionally more editorial than a conventional marketplace interface.

---

# Animations and Visual Direction

GSAP is part of the project's visual toolkit.

Existing or planned animation techniques include:

- ScrollTrigger
- Image reveal animations
- Paragraph/text reveals
- Smooth scrolling
- Hover transitions
- Product image transitions
- Cinematic section transitions
- Staggered motion
- Interactive visual sections

A key development rule is:

```text
Functionality first
        ↓
Polished UI
        ↓
Animations
        ↓
Optimization
```

Animations should enhance the experience without delaying commerce functionality.

---

# Error Handling and Loading States

The project uses explicit states rather than assuming API operations always succeed.

Common states:

```text
idle
loading
success
error
empty
```

Examples implemented across commerce pages include:

- Loading skeletons
- API error messages
- Empty cart
- Empty order history
- Unauthorized checkout
- Invalid token handling
- Product-not-found behavior
- Out-of-stock error messages
- Refresh actions
- Disabled submit buttons while requests are running

---

# React Effect / State Management Notes

During implementation, React's warning about synchronous state updates inside effects was encountered.

The relevant issue was calling state setters synchronously before awaiting an API request, for example:

```js
useEffect(() => {
  loadOrders();
}, []);
```

where `loadOrders()` immediately performed state changes before the first `await`.

The improved approach is:

- Keep event-driven state changes inside event handlers.
- Keep API state changes associated with async completion.
- Use `useCallback` when an async function needs to be an effect dependency.
- Include stable callback dependencies in `useEffect`.
- Avoid using effects as unnecessary state derivation mechanisms.

Example pattern:

```js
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

This approach also resolves the missing-dependency lint warning for `loadOrders`.

---

# Common Problems and Troubleshooting

## MongoDB authentication failure

Symptom:

```text
MongoDB connection failed: bad auth : authentication failed
```

Check:

- MongoDB username
- MongoDB password
- Database user permissions
- Correct Atlas cluster
- Correct connection string
- Special characters in passwords are URL-encoded
- IP/network access configuration

---

## CORS error

Check that Express includes:

```js
app.use(cors());
```

Also check the frontend API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables.

---

## `401 Not authorized`

Check:

```text
Authorization: Bearer YOUR_TOKEN
```

Make sure the frontend uses the token returned from login/register.

Also verify that the token hasn't expired and `JWT_SECRET` is unchanged.

---

## Orders do not load

Check:

1. User is authenticated.
2. Token exists in localStorage.
3. `/api/orders/my` works in Postman.
4. Authorization header is present.
5. `getMyOrders(token)` uses the correct endpoint.
6. Backend can find orders for the authenticated user.

---

## Cart appears empty after login

Check:

- `CartProvider` is inside `AuthProvider`.
- `AuthContext` supplies a valid token.
- `CartContext` calls `/api/cart` after authentication is initialized.
- Backend returns the cart for the authenticated user.

---

## Product images do not display

If MongoDB stores:

```text
/images/products/chair.jpg
```

the file must exist in the frontend's public/static path, for example:

```text
public/images/products/chair.jpg
```

Alternatively, store externally hosted image URLs.

Do not store a Vite import variable such as:

```js
import chair from "../assets/chair.jpg";
```

inside MongoDB.

---

## Checkout says stock is unavailable

This is normally a server-side validation result.

The product may have been purchased by another customer, or its stock may have been reduced since the item was added to the cart.

Refresh the cart and retry.

---

## React cascading-render warning

When React reports:

```text
Calling setState synchronously within an effect can trigger cascading renders
```

look for effects that immediately call state setters.

Avoid patterns like:

```js
useEffect(() => {
  setLoading(true);
}, []);
```

when the state can be initialized differently or controlled by the actual async/event lifecycle.

---

## React Hook missing dependency warning

If ESLint reports:

```text
React Hook useEffect has a missing dependency: 'loadOrders'
```

use a stable callback:

```js
const loadOrders = useCallback(async () => {
  ...
}, [token]);
```

and include it:

```js
useEffect(() => {
  loadOrders();
}, [loadOrders]);
```

---

# Recommended Folder Structure

A more complete target repository structure is:

```text
furniture-shop/
│
├── frontend/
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
│   │
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── README.md
└── .gitignore
```

---

# Development Guidelines

## 1. Keep API requests centralized

Use:

```text
src/services/api.js
```

instead of scattering `fetch()` calls throughout every component.

---

## 2. Keep business logic on the backend

For example:

```text
Frontend requests checkout
             ↓
Backend calculates price
Backend checks stock
Backend creates order
Backend changes inventory
```

Do not trust the frontend's calculated total.

---

## 3. Keep state responsibilities clear

### AuthContext

Authentication/user state.

### CartContext

Cart state.

### Local component state

Temporary UI concerns such as:

- Search text
- Open/closed dropdown
- Active tab
- Form input
- Expanded order details
- Local loading indicator

---

## 4. Do not mix unrelated stages

Payment should not be embedded into a half-finished cart/order implementation.

Get this working first:

```text
Product
 ↓
Cart
 ↓
Checkout
 ↓
Order
 ↓
Inventory
```

Then integrate payment verification.

---

## 5. Preserve the visual system

New components should follow the existing:

```text
#f0ddbc
#411900
```

visual direction unless there is a deliberate design reason to change it.

---

# Future Stages

## Stage 7 — Payment

Planned capabilities:

- Payment gateway integration
- Backend payment-order creation
- Card payment
- UPI payment
- Payment verification
- Webhook handling
- Payment failure handling
- Refund state
- Only mark an order paid after server-side verification

Target flow:

```text
Checkout
   ↓
Backend
   ↓
Create gateway payment order
   ↓
Payment provider
   ↓
Customer pays
   ↓
Provider returns result
   ↓
Backend verifies payment
   ↓
Order paymentStatus = paid
```

A provider such as Razorpay may be considered for the Indian deployment, but this README does not treat a specific gateway as already integrated.

---

## Stage 8 — Admin Dashboard

Planned/expanded admin features:

- Dashboard statistics
- Product management UI
- Category management UI
- Order management UI
- Customer management
- Inventory management
- Order status updates
- Product editing
- Product deletion
- Featured products

---

## Stage 9 — Advanced furniture features

Potential features include:

### Wishlist

```text
Add to Wishlist
Remove from Wishlist
Wishlist page
```

### Reviews

```text
★★★★★
4.8 / 5
```

### Advanced filters

- Category
- Price
- Material
- Color
- Availability

### Product dimensions

- Width
- Height
- Depth
- Weight
- Material

### 360° / interactive product viewer

Three.js/WebGL can be used to create an interactive furniture viewer.

---

# Future 3D Furniture Customizer

A major long-term idea for this project is a furniture configurator where customers can assemble customizable furniture from modular 3D components.

Target concept:

```text
Furniture Configurator
        ↓
Choose Base
        ↓
Choose Legs
        ↓
Choose Back
        ↓
Choose Arms
        ↓
Choose Seat
        ↓
Choose Wood Type
        ↓
Choose Wood Quality
        ↓
Choose Color / Finish
        ↓
Interactive 3D Preview
        ↓
Rotate / Zoom / Modify
        ↓
Calculate Price
        ↓
Add Custom Product to Cart
```

Potential technologies:

- Three.js
- React Three Fiber
- Drei
- GLTF / GLB models
- WebGL
- Modular product configuration data

This is a major feature and should be implemented only after the core commerce flow is stable.

---

# Craftsmanship Experience

The Craftsmanship page can communicate the furniture-making process as an interactive story:

```text
Raw Wood
   ↓
Selection
   ↓
Crafting
   ↓
Sanding
   ↓
Finishing
   ↓
Quality Check
   ↓
Finished Furniture
```

GSAP and image-reveal animations are suitable for this section.

---

# Journal / Content System

A future content section can contain articles such as:

- How to choose the right sofa
- Solid wood vs engineered wood
- How to maintain wooden furniture
- Ways to style a minimal bedroom
- Understanding furniture dimensions

This can eventually become a CMS-backed journal rather than static frontend content.

---

# Testing Strategy

The application should be tested at both API and UI levels.

## Customer test flow

```text
Register
  ↓
Login
  ↓
Browse products
  ↓
Search
  ↓
Filter
  ↓
Open product
  ↓
Add to cart
  ↓
Change quantity
  ↓
Checkout
  ↓
Enter address
  ↓
Create order
  ↓
Stock decreases
  ↓
Cart clears
  ↓
Order appears in history
```

## Authentication tests

```text
Wrong password → reject
Nonexistent email → reject
Duplicate registration → reject
Missing token → 401
Invalid token → 401
User accessing admin → 403
Admin accessing admin → allowed
```

## Cart tests

```text
Add valid product → success
Add invalid product → reject
Add quantity > stock → reject
Update quantity > stock → reject
Remove item → success
Clear cart → empty
```

## Order tests

```text
Empty cart → reject
Missing address → reject
Insufficient stock → reject
Valid checkout → order created
Successful order → inventory reduced
Successful order → cart cleared
```

---

# Production Considerations

Before deployment, the following should be completed or reviewed:

```text
□ Production environment variables
□ Restricted CORS origin
□ Strong JWT secret
□ Secure secret management
□ HTTPS
□ MongoDB production configuration
□ Rate limiting
□ Input validation
□ Request sanitization
□ Payment webhook verification
□ Payment signature verification
□ Image hosting / CDN
□ Error logging
□ Monitoring
□ Database backups
□ Frontend build optimization
□ API performance
```

Possible deployment architecture:

```text
GitHub
   │
   ├──────────────┐
   ↓              ↓
Frontend        Backend
React/Vite     Node/Express
   │              │
 Vercel        Render / VPS / suitable host
                  │
                  ↓
             MongoDB Atlas
                  │
                  ↓
            Payment Provider
```

---

# Performance Considerations

As the catalogue grows, product loading should eventually move from loading every product at once to server-side features such as:

```text
GET /api/products?page=1&limit=20
GET /api/products?category=living-room
GET /api/products?search=chair
GET /api/products?sort=price-low
```

Other future improvements:

- Database indexes
- Pagination
- Server-side filtering
- Image optimization
- Lazy loading
- CDN-backed images
- Route-level code splitting
- Memoized product components where appropriate
- Cache strategies

---

# Project Status

## Completed foundations

```text
✅ React/Vite frontend
✅ Tailwind styling
✅ Furniture storefront UI
✅ Node.js backend
✅ Express API
✅ MongoDB / Mongoose
✅ Product model
✅ Category model
✅ Product CRUD API
✅ Category CRUD API
✅ React → API integration
✅ Dynamic products
✅ Dynamic categories
✅ Search
✅ Category filtering
✅ Sorting
✅ User model
✅ bcrypt password hashing
✅ JWT authentication
✅ Profile endpoint
✅ Protected backend routes
✅ Admin role
✅ Admin middleware
✅ Cart model
✅ Cart API
✅ CartContext
✅ Persistent user cart
✅ Checkout integration
✅ Order model
✅ Order API
✅ Order history
✅ Inventory decrement
✅ Stock validation
✅ Order status system
✅ Order status timeline UI
✅ Empty/loading/error states
✅ React hook/effect warning cleanup
```

## Not yet considered complete

```text
⏳ Online payment gateway
⏳ Payment verification/webhooks
⏳ Full production shipping calculation
⏳ Full admin product/order/inventory UI
⏳ Wishlist
⏳ Reviews
⏳ Journal CMS
⏳ Full 3D furniture configurator
⏳ Production deployment hardening
⏳ Comprehensive automated test suite
```

---

# Stage Completion Checklist

## Stage 1

```text
✓ Requirements
✓ User journey
✓ Admin journey
✓ Feature planning
```

## Stage 2

```text
✓ Frontend page structure
✓ Furniture visual design
✓ Product UI
✓ Cart UI
✓ Checkout UI
✓ Account/admin UI foundation
```

## Stage 3

```text
✓ Node
✓ Express
✓ MongoDB
✓ Mongoose
✓ Product model
✓ Category model
✓ Product API
✓ Category API
```

## Stage 4

```text
✓ React → backend
✓ Dynamic products
✓ Dynamic categories
✓ Search
✓ Filtering
✓ Sorting
```

## Stage 5

```text
✓ User model
✓ Registration
✓ Login
✓ Password hashing
✓ JWT
✓ Profile
✓ Protected route
✓ Admin role
✓ Admin middleware
```

## Stage 6

```text
✓ Cart model
✓ Cart API
✓ CartContext
✓ Persistent user cart
✓ Stock checks
✓ Checkout
✓ Order model
✓ Order creation
✓ Inventory decrement
✓ Order history
✓ Order status
✓ Admin order endpoint
```

## Stage 7

```text
□ Payment gateway
□ Payment verification
□ Webhook
□ Paid order state
□ Refund handling
```

---

# Recommended Development Philosophy

The project should continue to be developed feature-by-feature rather than building every frontend page first and postponing all backend work.

Recommended pattern:

```text
FEATURE
  UI
   ↓
  API
   ↓
  Database
   ↓
  Connect
   ↓
  Test
```

For example:

```text
PRODUCT
  UI → API → DB → Connect → Test

CART
  UI → API → DB → Connect → Test

AUTH
  UI → API → DB → Connect → Test

ORDERS
  UI → API → DB → Connect → Test

PAYMENT
  UI → API → Provider → Verification → Test
```

The most important practical priority remains:

```text
Functionality
     ↓
Correctness
     ↓
Security
     ↓
UX/UI polish
     ↓
Animations
     ↓
Performance
```

This keeps the project useful even if advanced visual features take longer than expected.

---

# Final Project Vision

The long-term target is a premium furniture platform that combines:

```text
             FURNITURE BRAND EXPERIENCE
                       │
       ┌───────────────┼────────────────┐
       ↓               ↓                ↓
   E-Commerce       Editorial UI      3D/Interactive
       │               │                │
       ↓               ↓                ↓
 Products           Craftsmanship     Configurator
 Categories         Journal           Custom furniture
 Cart               About             WebGL / Three.js
 Checkout           Stories           Materials / finishes
 Orders             Visual design     Live model preview
 Payments
```

The core of the project is already structured so future features can be layered onto a proper backend rather than rebuilding the application from scratch.

---

# License

Add the project's chosen license here before public distribution.

Example:

```text
MIT License
```

Do not claim a license that has not actually been selected for the repository.

---

# Notes

This README documents the implementation developed during the project conversation and distinguishes implemented foundations from planned future capabilities. Exact filenames or additional components may differ slightly in the current local repository if the codebase has evolved after the implementation described here.

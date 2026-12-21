# Furniture Shop - Full-Stack E-Commerce Platform

A furniture-focused e-commerce application built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB and Mongoose**. The project combines an editorial storefront with commerce workflows such as product discovery, authentication, persistent carts, checkout, order history and inventory handling.

> **Project status:** Core foundations from development Stages 1-6 have been implemented progressively. The backend is deployed on Render and connected to MongoDB Atlas. Frontend deployment to Vercel and production hardening are the next steps. Online payment gateway integration is planned, not yet implemented.

## Highlights

- Furniture storefront with product details, search, category filtering and sorting.
- Product and category APIs backed by MongoDB.
- JWT-based registration, login and protected endpoints.
- User-specific persistent carts with quantity and stock validation.
- Checkout and order creation using server-side product prices and inventory.
- Customer order history and order-status tracking.
- Admin authorization foundation and management areas for products, categories, customers, orders and enquiries.
- Furniture configurator foundation, with further 3D capabilities planned.
- Docker Compose setup for running the frontend, backend and MongoDB locally.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router, JavaScript / JSX |
| UI and motion | Lucide React, GSAP, GSAP ScrollTrigger, Motion |
| 3D foundations | Three.js, React Three Fiber, Drei |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB |
| Authentication | bcryptjs, JSON Web Tokens |
| Local containers | Docker, Docker Compose, Nginx |
| Source control | Git, GitHub |

## Architecture

```text
Browser
  |
  v
React + Vite frontend
  |  API requests
  v
Node.js + Express API
  |
  v
Mongoose
  |
  v
MongoDB
```

The backend is the source of truth for authentication, user identity, permissions, product prices, stock, cart ownership, order totals and inventory changes.

## Repository Layout

```text
Furniture-Shop-Ecommerce-Website/
├── furnitureClient/          # React + Vite application
│   ├── public/               # Public static assets
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── furnitureServer/          # Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── images/
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
├── README.md
└── PROJECT_DOCUMENTATION.md
```

The repository uses the actual directory names `furnitureClient` and `furnitureServer`.

## Run Locally with Docker

### Prerequisites

- Docker Desktop with Docker Compose.
- Git, if cloning the repository.

### Start the application

```powershell
git clone https://github.com/Satpal2004/Furniture-Shop-Ecommerce-Website.git
cd Furniture-Shop-Ecommerce-Website
docker compose up --build -d
```

### Local services

| Service | URL / Address |
|---|---|
| React frontend (Nginx) | http://localhost:3000 |
| Express API | http://localhost:5000 |
| API health endpoint | http://localhost:5000/ |
| Local MongoDB | `mongodb://localhost:27017/furniture` |

The Compose network uses `mongodb://mongo:27017/furniture` from inside the backend container. The frontend build uses `VITE_API_URL=http://localhost:5000/api` for local browser requests.

Useful commands:

```powershell
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mongo
docker compose down
```

> The local MongoDB container is separate from the production MongoDB Atlas database. Its data is stored in the `furniture_mongo_data` Docker volume. Do not run `docker compose down -v` unless you intend to delete that local volume and its data.

## Run Without Docker

Install dependencies in each application directory:

```powershell
cd furnitureServer
npm ci
npm run dev
```

In a second terminal:

```powershell
cd furnitureClient
npm ci
npm run dev
```

For a non-Docker local run, configure the backend `.env` with `PORT`, `MONGO_URI`, `JWT_SECRET` and `JWT_EXPIRES_IN`. Configure the Vite frontend `.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit real `.env` files or secrets. The repository `.gitignore` excludes them.

## API Overview

The API is mounted under `/api`.

| Feature | Main endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile` |
| Products | `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` |
| Categories | `GET /api/categories`, `GET /api/categories/:id`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` |
| Cart | `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:productId`, `DELETE /api/cart/:productId`, `DELETE /api/cart` |
| Customer orders | `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/my/:id` |
| Admin orders | `GET /api/orders`, `PATCH /api/orders/:id/status` |

Protected endpoints use a bearer token:

```http
Authorization: Bearer <JWT>
```

See the [complete project documentation (Markdown)](PROJECT_DOCUMENTATION.md) or [PDF version](PROJECT_DOCUMENTATION.pdf) for request examples, data models, application flows, setup details, troubleshooting and the development roadmap.

## Image Handling

- Imported React assets live in `furnitureClient/src/assets`.
- Frontend static images live in `furnitureClient/public/images` and are served by Vite/Nginx from `/images/...`.
- Backend static images live in `furnitureServer/images` and are served by Express from `/images/...`.
- Product documents store image path strings in their `images` array. The current admin product form accepts image paths/URLs as text; it does not implement binary file uploads.

For product images served by the frontend, the referenced file must exist under `furnitureClient/public/images`. For production administrator-uploaded files, use persistent external object storage rather than a container's ephemeral filesystem if file-upload functionality is added later.

## Deployment

Current deployment direction:

- **Backend:** Render, built from `furnitureServer/Dockerfile`.
- **Database:** Existing MongoDB Atlas database (`furniture`).
- **Frontend:** Vercel, with the project root set to `furnitureClient`.

The deployed backend base URL is:

```text
https://furniture-backend-9r76.onrender.com
```

Set the Vercel production environment variable to:

```env
VITE_API_URL=https://furniture-backend-9r76.onrender.com/api
```

After the Vercel domain is known, restrict backend CORS to the actual frontend origin (and the local development origin where needed). Keep `MONGO_URI`, `JWT_SECRET` and other backend secrets only in Render's environment settings.

## Security and Business Rules

- Passwords are hashed with bcrypt; plain-text passwords must never be stored.
- JWT secrets stay on the backend and are not exposed through `VITE_` variables.
- Backend middleware validates tokens and admin roles; frontend route guards are not a substitute for backend authorization.
- The backend calculates order prices and checks current stock rather than trusting client-submitted totals or inventory.
- Cart and order queries must be scoped to the authenticated user.
- An order must not be marked as paid until a payment provider's result is verified server-side.
- Production CORS should allow only the intended frontend origins.
- Use managed database backups, rate limiting, input validation and monitoring before accepting real customer traffic.

## Roadmap

1. Complete Vercel frontend deployment and production CORS configuration.
2. Verify production product/category data and customer/admin flows.
3. Complete deployment hardening, monitoring, backups and automated tests.
4. Implement payment gateway integration, server-side verification and webhooks.
5. Expand admin, wishlist, reviews, journal/CMS and advanced catalogue features.
6. Extend the 3D furniture configurator with modular GLTF/GLB assets and live pricing.

## Design Direction

The visual direction is a premium, editorial furniture storefront using warm beige (`#f0ddbc`) and deep brown (`#411900`), generous spacing, large imagery, restrained borders, expressive typography and motion that supports rather than delays the shopping experience.

## License

No license has been selected in this repository documentation. Add a license file and update this section only after choosing the project's license.

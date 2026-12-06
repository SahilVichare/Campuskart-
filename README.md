# Campus Kart

A full-stack campus marketplace built exclusively for **Atharva University, Mumbai** students. A single student account supports both buying and selling textbooks, electronics, cameras, watches, footwear, jewellery, dorm essentials, and sports gear.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend:** Node.js, Express.js, Multer (multi-image uploads)
- **Database:** MySQL (`mysql2/promise` with parameterized queries & InnoDB transactions)
- **Authentication:** JWT (`jsonwebtoken`) + `bcrypt` password hashing

---

## Project Structure

```text
├── public/                 # Static assets, logo, banners
├── src/
│   ├── api/                # Fetch API client & JWT token helpers
│   ├── components/         # Navbar, Footer, ProductCard, SellerChatDrawer, etc.
│   ├── context/            # MarketplaceContext (REST API state)
│   ├── data/               # Categories, colleges, degrees, pickup zones
│   ├── hooks/              # usePersistentForm (local form drafts)
│   ├── pages/              # Home, Explore, Categories, Sell, Cart, Checkout, Dashboards, etc.
│   └── types/              # TypeScript interfaces
├── server/
│   ├── config/             # Environment validation & MySQL pool
│   ├── controllers/        # Route handlers (auth, categories, products, cart, wishlist, orders, conversations)
│   ├── middleware/         # JWT auth, errorHandler, multer upload, validation
│   ├── models/             # Parameterized MySQL queries & order transaction logic
│   ├── routes/             # Express REST routers
│   ├── utils/              # JSON parsing helpers
│   ├── app.js              # Express app setup
│   ├── server.js           # Server entry point
│   ├── database.sql        # Complete MySQL schema & category seeds
│   └── .env.example        # Environment variable template
└── vite.config.ts          # Vite config with /api & /uploads proxy
```

---

## Installation Instructions

1. **Install frontend dependencies** (from the project root):
   ```bash
   npm install
   ```

2. **Install backend dependencies** (from `server/`):
   ```bash
   cd server
   npm install
   ```

---

## MySQL Database Setup

1. Ensure MySQL Server (8.0+ recommended) is running locally.
2. Import the complete schema and default category records from `server/database.sql`:
   ```bash
   mysql -u root -p < server/database.sql
   ```
   This creates the `campus_kart` database and all 10 tables:
   - `users`
   - `categories`
   - `products`
   - `carts`
   - `cart_items`
   - `orders`
   - `order_items`
   - `wishlist`
   - `conversations`
   - `messages`

---

## Environment Variables

Copy `server/.env.example` to `server/.env` and configure your local credentials:

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=campus_kart

JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
```

---

## Running Frontend & Backend

1. **Start the Backend API server** (from `server/`):
   ```bash
   cd server
   npm run dev
   ```
   The API will listen on `http://localhost:5000` (health check: `GET /api/health`).

2. **Start the Frontend Vite dev server** (from the project root):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`. Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:5000`.

3. **Production Frontend Build**:
   ```bash
   npm run build
   ```

---

## API Endpoints

### Health
- `GET /api/health` — Server health check

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a student account (`bcrypt` hashed password + JWT)
- `POST /api/auth/login` — Sign in with email & password (returns JWT + user profile)
- `GET /api/auth/me` — Get current authenticated user profile *(Protected)*
- `PUT /api/auth/me` — Update profile fields *(Protected)*
- `POST /api/auth/me/addresses` — Add a saved hostel/campus address *(Protected)*

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories with live active product counts
- `GET /api/categories/:slug` — Get single category details & product count

### Products (`/api/products`)
- `GET /api/products` — List products (query params: `category`, `condition`, `availability`, `sellerId`, `minPrice`, `maxPrice`, `q`, `sort`)
- `GET /api/products/:id` — Get single product details
- `POST /api/products/upload-images` — Upload up to 4 product images (`multipart/form-data`, field `images`) *(Protected)*
- `POST /api/products` — Create a product listing (enforces clothing prohibition) *(Protected)*
- `PUT /api/products/:id` — Update own listing *(Protected, Owner/Admin)*
- `DELETE /api/products/:id` — Delete own listing *(Protected, Owner/Admin)*

### Shopping Cart (`/api/cart`) *(Protected)*
- `GET /api/cart` — Get current user's cart & items
- `POST /api/cart/items` — Add product or increment quantity (stock-validated)
- `PUT /api/cart/items/:productId` — Update item quantity
- `DELETE /api/cart/items/:productId` — Remove item from cart
- `DELETE /api/cart` — Clear cart

### Wishlist (`/api/wishlist`) *(Protected)*
- `GET /api/wishlist` — Get saved wishlist items
- `POST /api/wishlist/toggle` — Toggle a product in wishlist
- `DELETE /api/wishlist/:productId` — Remove item from wishlist

### Orders (`/api/orders`) *(Protected)*
- `POST /api/orders` — Place order inside a MySQL transaction (locks & decrements stock, creates `orders` + `order_items`, clears cart)
- `GET /api/orders/my` — Get buyer order history
- `GET /api/orders/sales` — Get incoming orders for seller's listings
- `GET /api/orders/:orderId` — Get order details (buyer, seller, or admin only)
- `PATCH /api/orders/:orderId/status` — Advance or update order status *(Seller/Admin)*

### Messaging (`/api/conversations`) *(Protected)*
- `GET /api/conversations` — List conversations for the logged-in buyer/seller
- `POST /api/conversations` — Start or retrieve a conversation for a product
- `GET /api/conversations/:conversationId` — Get conversation & message history *(Participant only)*
- `POST /api/conversations/:conversationId/messages` — Send a message *(Participant only)*
- `PATCH /api/conversations/:conversationId/block` — Toggle block status *(Participant only)*
- `PATCH /api/conversations/:conversationId/report` — Report conversation *(Participant only)*

---

## Student Verification & Admin Endpoints (`/api/verifications`)

- `POST /api/verifications` — Submit Student ID verification (`multipart/form-data` with field `document`, saved privately under `server/private_uploads/verifications/`) *(Protected)*
- `GET /api/verifications/me` — Get current student's verification request status *(Protected)*
- `GET /api/verifications` — List all student verification requests *(Admin Only)*
- `GET /api/verifications/:id/document` — Stream uploaded ID document *(Admin Only)*
- `PATCH /api/verifications/:id/approve` — Approve student & activate verified badge *(Admin Only)*
- `PATCH /api/verifications/:id/reject` — Reject student verification with note *(Admin Only)*

---

## Production Deployment Guide

1. **MySQL Database (Managed MySQL / RDS / Railway / DigitalOcean):**
   - Create a production MySQL 8.0+ database and import `server/database.sql`.
   - Never use `root` without a strong password; create a dedicated application user with privileges scoped to `campus_kart`.
2. **Backend (Node.js + Express on Render / Railway / EC2 / VPS):**
   - Configure environment variables from `server/.env.production.example` (`NODE_ENV=production`, `CLIENT_ORIGIN=https://your-frontend-domain.com`, `DB_*`, `JWT_SECRET`).
   - Run `npm install --omit=dev` and `npm start` inside `server/`.
   - **Image Storage in Production:** Local disk folders (`server/uploads/products/` and `server/private_uploads/verifications/`) are ephemeral on container platforms unless mounted to a persistent volume (e.g., Render Disk / Railway Volume / EBS). For multi-instance or serverless scaling, configure `server/middleware/upload.js` to stream uploads to S3-compatible object storage or Cloudinary and store the resulting object URL/key in MySQL.
3. **Frontend (React + Vite on Vercel / Netlify / Cloudflare Pages):**
   - Set `VITE_API_BASE_URL` (see `.env.production.example`) to your deployed backend URL.
   - Build command: `npm run build` | Output directory: `dist/`.
   - Configure SPA rewrite rules so all routes serve `index.html`.

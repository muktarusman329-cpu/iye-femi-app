# Iya-Femi Restaurant – Online Food Ordering System

**Fresh Food, Fast Delivery** — A production-ready full-stack food ordering platform built for a Nigerian restaurant.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, TailwindCSS, Framer Motion, Zustand |
| Backend | Node.js, Express, MongoDB (Mongoose) |
| Auth | JWT + bcrypt |
| Real-time | Socket.io |
| Payments | Paystack (Nigeria) |

## Project Structure

```
iya-femi-app/
├── frontend/          # Next.js customer & admin UI
│   ├── src/app/       # Pages (App Router)
│   ├── src/components/
│   ├── src/store/     # Zustand state (cart, auth, theme)
│   ├── src/utils/     # API client, socket helpers
│   └── src/animations/
├── backend/           # Express REST API + Socket.io
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── sockets/
├── database/          # Seed data reference
├── .env.example
└── README.md
```

## Features

### Customer
- Browse menu with category filters & search
- Food detail pages with add-to-cart
- Persistent cart with sticky sidebar (desktop)
- Checkout with delivery details
- Pay on Delivery or Paystack online payment
- Real-time order tracking
- Live chat support widget
- Dark/light mode toggle

### Admin
- Secure JWT login
- Real-time incoming orders dashboard
- Update order status (Pending → Preparing → Out for Delivery → Delivered)
- Add/delete food items
- Sales summary dashboard
- Live chat with customers

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
cd iya-femi-app

# Backend
cd backend
cp .env.example .env
npm install

# Frontend
cd ../frontend
cp .env.example .env.local
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/iya-femi
JWT_SECRET=your_secure_random_string
FRONTEND_URL=http://localhost:3000
PAYSTACK_SECRET_KEY=sk_test_xxx
```

Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_xxx
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates sample Nigerian menu items and an admin account:
- **Email:** `admin@iyafemi.com`
- **Password:** `admin123456`

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Login |
| GET | `/api/foods` | List menu items |
| GET | `/api/foods/:id` | Food details |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:id` | Get order |
| PUT | `/api/orders/:id/status` | Update status (admin) |
| GET | `/api/orders/summary` | Sales summary (admin) |
| POST | `/api/payments/initialize` | Start Paystack payment |
| GET | `/api/payments/verify` | Verify payment |
| POST | `/api/chat` | Send chat message |

## Deployment Guide

### Frontend → Vercel

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to `frontend`
4. Add environment variables:
   - `NEXT_PUBLIC_API_URL` → your Render backend URL + `/api`
   - `NEXT_PUBLIC_SOCKET_URL` → your Render backend URL
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` → Paystack public key
5. Deploy

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repo, set root directory to `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from `.env.example`
6. Use [MongoDB Atlas](https://www.mongodb.com/atlas) for production database
7. Update `FRONTEND_URL` to your Vercel domain

### Paystack Setup

1. Create account at [paystack.com](https://paystack.com)
2. Get test keys from Dashboard → Settings → API Keys
3. Set callback URL to `https://your-domain.com/checkout/verify`
4. Use live keys in production

## Security

- JWT authentication with 30-day expiry
- bcrypt password hashing (12 rounds)
- Helmet security headers
- express-rate-limit (100 req/15min API, 10 req/15min auth)
- express-mongo-sanitize (NoSQL injection prevention)
- CORS restricted to frontend URL
- Admin routes protected with role middleware

## License

MIT — Built for Iya-Femi Restaurant 🇳🇬

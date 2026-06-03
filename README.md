# INVNTRY — Inventory & Order Management System

A full-stack Inventory & Order Management System built with **FastAPI**, **React**, and **PostgreSQL**, fully containerized with Docker.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Python 3.11, FastAPI, SQLAlchemy 2, Pydantic v2 |
| Database | PostgreSQL 15 |
| Containers | Docker, Docker Compose |
| Frontend Server | Nginx (production) |

---

## Features

- **Products** — Create, read, update, delete. Unique SKU enforcement. Stock tracking.
- **Customers** — Create, read, delete. Unique email enforcement.
- **Orders** — Create with multiple line items. Auto-calculates total. Reduces stock on creation. Restores stock on cancellation.
- **Dashboard** — Summary stats: total products, customers, orders, low-stock alerts (≤10 units).
- **Business logic** — Insufficient stock prevents order placement. All inputs validated server-side.

---

## Running Locally with Docker Compose

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd inventory-system
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env if needed (change passwords for production)
```

### 3. Start all services

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

### 4. Stop

```bash
docker compose down
# To also remove the database volume:
docker compose down -v
```

---

## API Reference

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products |
| POST | `/products` | Create a product |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List all customers |
| POST | `/customers` | Create a customer |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | List all orders |
| POST | `/orders` | Create an order |
| GET | `/orders/{id}` | Get order by ID |
| DELETE | `/orders/{id}` | Cancel/delete order |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Stats + low-stock list |

Full interactive docs at `/docs` (Swagger UI) and `/redoc`.

---

## Deployment

### Backend — Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo, set **Root Directory** to `backend`
3. Set **Runtime** to Docker
4. Add environment variables:
   ```
   DATABASE_URL=postgresql://user:pass@host:5432/dbname
   ALLOWED_ORIGINS=https://your-frontend.vercel.app
   ```
5. Create a **PostgreSQL** database on Render and copy the internal connection string

### Backend — Railway

```bash
railway login
railway init
railway add postgresql
railway up --service backend
# Set DATABASE_URL from the provisioned Postgres
```

### Frontend — Vercel

1. Import the repo on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-backend.onrender.com
   ```
4. Deploy — Vercel auto-detects Create React App

### Frontend — Netlify

```bash
cd frontend
npm run build
# Drag & drop the `build/` folder to Netlify, or use the CLI:
netlify deploy --prod --dir=build
```
Set env var `REACT_APP_API_URL` in Netlify site settings → Build & deploy → Environment.

---

## Docker Hub

To push the backend image:

```bash
docker build -t yourdockerhubuser/invntry-backend:latest ./backend
docker push yourdockerhubuser/invntry-backend:latest
```

Update `docker-compose.yml` to use the published image instead of building locally:
```yaml
backend:
  image: yourdockerhubuser/invntry-backend:latest
```

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── database.py       # SQLAlchemy engine & session
│   │   ├── models/
│   │   │   └── models.py         # ORM models (Product, Customer, Order, OrderItem)
│   │   ├── schemas/
│   │   │   └── schemas.py        # Pydantic request/response schemas
│   │   ├── routes/
│   │   │   ├── products.py
│   │   │   ├── customers.py
│   │   │   ├── orders.py
│   │   │   └── dashboard.py
│   │   └── main.py               # FastAPI app entry point
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/layout/
│   │   │   └── Sidebar.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   ├── services/
│   │   │   └── api.js            # Axios API calls
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css             # Full design system
│   ├── nginx.conf
│   ├── package.json
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

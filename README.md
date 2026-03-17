# Enhanced Annual Customer Event Site

A complete events, registration, sponsor, and dashboard mono-repository application built to specifically handle heavy attendance requirements gracefully via a streamlined, cohesive tech stack. 

This monolith isolates four frontends, centralizes them around an API gateway, utilizes real-time queuing for background analytics, and maps straight to PostgreSQL instances via Prisma object-relational mapping.

## Tech Stack Overview

### Frontends
Four separate applications built with **React** (via Vite) and styled natively using elegant Vanilla CSS:
- `/apps/registration-site` (Port `3001`): Registration with dynamic waitlist tracking.
- `/apps/sponsor-portal` (Port `3002`): Sponsor purchasing ledger and direct attendee package allocation logic.
- `/apps/dashboard` (Port `3003`): The Executive Dashboard reflecting real-time analytics pulled under 60 seconds from the active event bus.
- `/apps/scanner-app` (Port `3004`): The ops team QR checkout hub which binds to real physical device cameras via `html5-qrcode`.

### Micro-Services/APIs
Built with standard **Node.js/Express**:
- `/apps/api` (Port `4000`): Modular controller routes abstracting Registration, Payment Intents, Allocation checking, and Dashboard reporting.
- `/apps/stream-worker`: Standing background task that pulls messages sequentially from Redis instances and structures optimized JSON structures into OLAP tables.

### Databases & Stores
- **PostgreSQL**: Serving as both OLTP (for raw orders) and OLAP (for the streaming aggregations).
- **Redis**: As an async message publisher queue to separate analytical logging away from high-priority fast transactions like Check-ins and Purchases.
- **Prisma**: The ORM (`/packages/db`) used centrally.

---

## 🚀 Getting Started Locally

### 1. Requirements
Ensure you have the latest `Node 20+` and `Docker Desktop` installed on your machine.

### 2. Environment Variables
Create a standard `.env` file at the root:
```env
DATABASE_URL="postgresql://admin:password@localhost:5432/event_db?schema=public"
REDIS_HOST="localhost"
REDIS_PORT=6379
PORT=4000
```

### 3. Quick Start 

Start up both the remote `PostgreSQL` and `Redis` images using `docker-compose`:
```bash
docker compose up -d
```

Install local modules recursively throughout the monorepo:
```bash
npm install
```

Deploy the Prisma schema definition onto the active database:
```bash
cd packages/db 
npx prisma db push
cd ../..
```

Execute all applications dynamically inside watch shells:
```bash
npm run dev
```

The apps will all automatically reload if you attempt to edit any file in the suite. You can visit the frontends locally on ports `:3001` to `:3004`.

# Pingaksh – A Boutique Stay (Badi, Udaipur, Rajasthan)

Complete full-stack hospitality website, live reservation engine, WhatsApp & Razorpay booking checkout, and Admin Management System built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **Razorpay**.

---

## Key Features

- **Contemporary Royal Rajasthani Luxury UI**: Warm ivory, royal maroon, sandstone beige, antique gold accents, subtle architectural *jaali* dividers, and editorial serif + clean sans-serif typography (`Cormorant Garamond`, `Cinzel`, `Plus Jakarta Sans`).
- **Authentic Property Photography**: All uploaded property `.webp` photographs organized in `public/images/property/` with responsive WebP/AVIF delivery and a swipe-enabled full-screen gallery lightbox across 7 categories.
- **Complete Public Pages**:
  - `/` — 17-section cinematic Homepage with live Availability Search Widget
  - `/about` — Brand story, hospitality philosophy, architecture, and craft
  - `/rooms` — Dynamic database-driven room categories, occupancy, amenities, and rates
  - `/gallery` — 7-category interactive lightbox gallery with keyboard & mobile swipe support
  - `/experiences` — Rooftop sunset terrace, Aravalli horizons, conservatory dining, and Udaipur highlights
  - `/location` — Badi, Udaipur map embed, arrival directions, and configurable attractions/hubs
  - `/contact` — Direct contact channels, WhatsApp booking concierge, and persisted Enquiry Form
  - `/book` & `/booking/[reference]` — Transactional booking engine + confirmation pages
- **Advanced Booking Engine**:
  - Real-time inventory checking (`RoomCategory.totalRooms - BlockedDate - active Bookings`)
  - Transactional double-booking prevention
  - Seasonal rate overrides & minimum-night restrictions
  - Configurable GST/taxes & optional additional charges
  - **Method 1: WhatsApp Booking** — Prefilled WhatsApp message with guest name, dates, guests, room category, estimated amount, and unique booking reference (`PNG-...`)
  - **Method 2: Online Booking via Razorpay** — Server-side order creation, HMAC-SHA256 signature verification, payment status tracking, and automatic fallback notice when credentials are not yet configured
- **Admin Dashboard (`/admin`)**:
  - Role-based JWT authentication (`OWNER`, `MANAGER`, `STAFF`)
  - Live KPI overview (arrivals, check-ins/check-outs, enquiries, revenue)
  - Booking management with search, filters, lifecycle status updates, and CSV export
  - Room category CRUD with image uploads
  - Blocked dates & seasonal pricing management
  - 16-item **Owner Configuration Checklist & Website CMS**

---

## Quick Local Setup

```bash
cd C:\pingaksh
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open:
- **Website**: `http://localhost:3000`
- **Admin Dashboard**: `http://localhost:3000/admin`

Default seeded credentials (change immediately in production):
- **Owner**: `owner@pingaksh.com` / `Pingaksh@2026`
- **Manager**: `manager@pingaksh.com` / `Manager@2026`

---

## Switching to PostgreSQL or Supabase (Production)

1. Provision a PostgreSQL database (or Supabase project) or start the included container:
   ```bash
   docker compose up -d
   ```
2. Update `.env`:
   ```env
   DATABASE_URL="postgresql://pingaksh:pingaksh_secure_password@localhost:5432/pingaksh?schema=public"
   AUTH_SECRET="generate-a-long-random-64-char-secret"
   NEXT_PUBLIC_SITE_URL="https://your-custom-domain.com"
   ```
3. Copy `prisma/schema.postgres.prisma` over `prisma/schema.prisma`, then run:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

---

## Razorpay Configuration

1. Obtain Test or Live credentials from the Razorpay Dashboard (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
2. Add them either to `.env` (recommended for secrets in production) or via `/admin/settings`.
3. Never commit `.env` or secret keys to version control.

---

## Database Backup Strategy

- **PostgreSQL / Supabase**: Enable daily automated point-in-time snapshots in Supabase or schedule `pg_dump` cron backups to encrypted object storage (`pg_dump "$DATABASE_URL" | gzip > backup-$(date +%F).sql.gz`).
- **SQLite (local/small VPS)**: Schedule atomic online backups via `sqlite3 prisma/dev.db ".backup 'backups/pingaksh-$(date +%F).db'"`.

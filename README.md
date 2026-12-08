# Pingaksh – A Boutique Stay (Badi, Udaipur, Rajasthan)

Informational hospitality website for **Pingaksh – A Boutique Stay**, built cleanly with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Lenis** smooth scrolling — **zero database dependencies**, ready for instant deployment on Vercel.

---

## Pages

- `/` — Hero with video, Availability Enquiry widget (WhatsApp), Heritage & Interiors, Featured Guest Rooms, The Pingaksh Experience, Gathering Spaces, and Rooftop Terrace
- `/about` — Brand story, Hospitality Philosophy, Mewar Craft & Heritage, and Guest Experience
- `/rooms` — `The Mandala Room` & `Botanical Fresco Deluxe Room` interactive room galleries, specifications, amenities, and direct WhatsApp/phone enquiry
- `/gallery` — 16 curated property photographs with category filter tabs & swipe-enabled lightbox
- `/experiences` — Rooftop Terrace, Aravalli Horizons, Conservatory Dining & Explore Udaipur highlights
- `/contact` — Clickable phone (`+91 86905 44450`), WhatsApp (`https://wa.me/918690544450`), email (`reservations@pingakshstay.in`), Google Maps embed, and WhatsApp enquiry form

---

## Static Content Modules

- `src/data/siteConfig.ts` — Centralized property copy, address, WhatsApp, phone, email, check-in/out timings, Google Maps & SEO configuration
- `src/data/rooms.ts` — Room categories, specifications, amenities, and verified photo sets
- `src/data/gallery.ts` — Complete gallery photography dataset across 7 categories

---

## Local Development & Deployment

```bash
npm install
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Deploys directly to **Vercel** with no database or environment secrets required. Optional public variables in `.env.example`: `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GA_ID`.

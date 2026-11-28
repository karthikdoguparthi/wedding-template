# Indian Wedding Invitation Web App

A refined, mobile-first digital Indian wedding invitation and guest management platform crafted with **React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Supabase**.

Designed to feel like bespoke luxury wedding stationery—warm ivory paper textures, muted burgundy, antique gold accents, subtle floral ornaments, soft instrumental ambience, personalized guest invitation links, and a protected administrator dashboard.

---

## Key Features

### Guest Experience
- **Stationery Opening Curtain**: Full-screen welcome card with traditional blessings, couple names, wedding date, personalized guest greeting (`/invite/:token`), and smooth reveal transition.
- **Background Instrumental Ambience**: Built-in copyright-free Raga Bhupali tanpura & bansuri audio loop with play/pause, mute/unmute, 0–100% volume control, and session persistence.
- **Wedding Invitation & Live Countdown**: Digital printed-card layout with Days/Hours/Minutes/Seconds countdown that transitions to *"The celebrations have begun"* once the wedding date arrives.
- **Optional Story Section**: Editorial alternating timeline (*"A Little Story of Us"*) that hides automatically when disabled or empty.
- **Celebrations Timeline**: Chronological itinerary for Haldi, Mehendi, Sangeet, Baraat & Pheras, and Reception with dress codes, notes, and Google Maps links.
- **Venue & Travel Guide**: Interactive map embed, Get Directions link, parking/valet details, nearby hotels, and out-of-town travel instructions.
- **Masonry Photo Gallery**: Category filters, lazy loading, and full-screen keyboard/touch lightbox.
- **Duplicate-Safe RSVP System**: Attendance options (*Joyfully Accept*, *Regretfully Decline*, *Not Sure Yet*), party size, event-wise selection, dietary preferences, and SHA-256 fingerprint deduplication.

### Protected Administrator Dashboard (`/admin`)
- **RSVP Analytics**: Total invited, responses received, confirmed, declined, pending, expected attendee count, and event-wise attendance breakdown.
- **Wedding & Story Editor**: Update couple names, dates, venue, blessings, travel details, and story milestones without editing code.
- **Event Management**: Add, edit, delete, and reorder wedding functions.
- **Guest & Invite Management**: Search/filter guests, import via CSV, track invite/RSVP status, and copy unique `/invite/:token` URLs.
- **Gallery & Music Management**: Upload photos and custom background audio directly to Supabase Storage.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, Lucide Icons
- **Backend & Auth**: Supabase (PostgreSQL, Row Level Security, RPC functions, Auth, Storage)

---

## Project Structure

```text
├── public/
│   ├── audio/                 # Default copyright-free instrumental ambience
│   └── images/                # Wedding hero, venue, florals, and OG preview assets
├── scripts/
│   └── generate-audio.mjs     # Utility to regenerate the ambient WAV loop
├── supabase/
│   └── schema.sql             # Database tables, RLS policies, RPCs, and storage buckets
├── src/
│   ├── components/            # Invitation sections, ornaments, music player, admin tabs
│   ├── context/               # Persistent Audio/Music React context
│   ├── data/                  # Sample wedding seed data
│   ├── lib/                   # Supabase client & unified data service
│   ├── pages/                 # InvitationPage, AdminLoginPage, AdminDashboardPage
│   └── types/                 # TypeScript domain models
└── .env.example               # Environment variable template
```

---

## Getting Started

### 1. Install & Run Locally

```bash
npm install
npm run dev
```

When Supabase environment variables are not configured, the app runs in **Local Preview Mode** (persisting changes in `localStorage`) so you can preview and test all features immediately.

### 2. Connect Supabase (Production)

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** and execute [`supabase/schema.sql`](./supabase/schema.sql) to create tables, Row Level Security policies, RPCs, and storage buckets.
3. In **Authentication → Users**, create an admin user (email + password, with **Auto Confirm User** enabled) for `/admin/login`.
4. Copy `.env.example` to `.env.local` and add your project credentials:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```

5. Restart `npm run dev` (or build with `npm run build` for deployment).

---

## CSV Guest Import Format

```csv
full_name,email,phone,group_name,category,invited_count,personal_message
Rahul Verma,rahul@example.com,+91 98765 43210,College Friends,Friends,2,Cannot wait to celebrate with you!
```

Supported categories: `Family`, `Friends`, `Colleagues`, `Other`.

---

## Security Notes

- Guest lists and RSVP submissions are protected by Supabase **Row Level Security (RLS)** and are readable only by authenticated administrators.
- Personalized invite lookups and duplicate-safe RSVP submissions use `SECURITY DEFINER` PostgreSQL RPCs (`get_guest_by_token`, `submit_rsvp`) without exposing private guest tables.
- Never place your Supabase `service_role` key in frontend `.env` files.

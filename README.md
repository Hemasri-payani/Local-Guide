# LocalGuide — Full-Stack Starter

A runnable MVP starter for a location-based local-tour-guide booking platform.

## Stack
- Frontend: React + Vite + JavaScript + Tailwind CSS v4
- Backend: Node.js + Express
- Database/Auth/Storage: Supabase (PostgreSQL + Supabase Auth + Storage)
- Maps: Google Maps integration is prepared as a placeholder; add your own key when ready.

## Requirements
- Node.js 20+
- npm
- Supabase project

## 1. Database setup
1. Create a Supabase project.
2. Open SQL Editor.
3. Run `database/schema.sql`.
4. In Supabase Authentication settings, enable Email provider.
5. Create a Storage bucket named `guide-photos` (public for this starter; tighten policies before production).

## 2. Configure environment variables
Copy:
- `frontend/.env.example` to `frontend/.env`
- `backend/.env.example` to `backend/.env`

Fill in the values from Supabase Project Settings → API.

Important:
- `VITE_SUPABASE_ANON_KEY` is a public anon key and can be used in the browser.
- `SUPABASE_SERVICE_ROLE_KEY` is secret. Keep it ONLY in `backend/.env`. Never put it in frontend files or commit it to GitHub.

## 3. Install and run
Open two terminals.

Terminal A:
```bash
cd backend
npm install
npm run dev
```

Terminal B:
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend health: http://localhost:5000/api/health

## Included functionality
- Responsive home page and navigation
- Explore destination cards
- Guide discovery and search/filtering
- Guide profile view
- Tourist registration/login through Supabase Auth
- Guide registration/profile creation
- Booking request creation through Express API
- Guide booking request list and accept/reject endpoints
- SQL schema, indexes, and starter Row Level Security policies

## Important MVP notes
This is a learning/MVP foundation, not a production-ready marketplace. Before public launch:
- Add server-side authorization checks for every role-sensitive operation.
- Add booking overlap/transaction protection (database function or transaction).
- Add verified guide approval workflow and admin tools.
- Add payment provider integration; do not store card details.
- Add Google Maps key restrictions, geocoding, and location consent.
- Add rate limits, logging, input validation, tests, privacy policy, and stronger storage policies.
- Review and tighten all RLS policies for your exact product rules.

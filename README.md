# SlotCare (SDG 3.8)

Small-clinic appointment booking MVP built with **NestJS**, **MongoDB (Mongoose)**, **React (Vite)**, and **TypeScript**.

> **Disclaimer:** SlotCare uses invented/synthetic demo data only and does **not** provide medical diagnosis or treatment.

## Live Deployment
- **Frontend (Web):** https://slotcare-1.onrender.com
- **API (Backend):** https://slotcare-qken.onrender.com
- **API Docs (Swagger):** https://slotcare-qken.onrender.com/api/docs
- **Repository:** https://github.com/chikwanineS/Slotcare (`main`)

## Tech Stack
- **Backend:** NestJS, Mongoose, JWT authentication, role guards (`PATIENT`, `CLINIC_STAFF`), Swagger (`/api/docs`)
- **Database:** MongoDB Atlas (`users`, `slots`, `appointments` with embedded `slotSnapshot`)
- **Frontend:** React, Vite, TypeScript, mobile-first (`360px`) layout
- **Testing:** Unit tests (`AppointmentsService`) and E2E workflow spec (`test/appointments.e2e-spec.ts`)

## Synthetic Demo Accounts
- **Patient:** `patient@slotcare.test` / `Pass1234!` (`PATIENT`)
- **Clinic Staff:** `staff@slotcare.test` / `Pass1234!` (`CLINIC_STAFF`)

## Local Development
1. **API (`apps/api`):**
   - Configure `apps/api/.env` from `apps/api/.env.example` (`MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`).
   - Run `npm run seed`, then `npm run start:dev` (port `3000`).
2. **Web (`apps/web`):**
   - Configure `apps/web/.env` from `apps/web/.env.example` (`VITE_API_URL=http://localhost:3000`).
   - Run `npm run dev` (typically `http://localhost:5173`).

## Deployment Notes (Render)
- **API (`apps/api`):** Build with `npm install --include=dev && npm run build` (so Nest CLI devDependencies are available when `NODE_ENV=production`), start with `node dist/main.js`, and set `CORS_ORIGIN` to the exact frontend origin(s) without paths or trailing slashes.
- **Web (`apps/web`):** Build with `npm install && npm run build`, publish `dist`, set `VITE_API_URL`, and configure a `/* -> /index.html` **Rewrite** rule so client routes (such as `/login`, `/slots`, `/bookings`) survive refreshes.
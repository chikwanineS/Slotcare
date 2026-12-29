# SlotCare — Engineering & Submission Notes

## Architecture & Data Model
SlotCare is structured as a monorepo with `apps/api` and `apps/web` backed by MongoDB Atlas across three collections:
- `users`: credentials (`bcrypt` hashes) and role metadata (`PATIENT`, `CLINIC_STAFF`).
- `slots`: clinic appointment availability with server-side filtering (`serviceType`, `status`) and pagination.
- `appointments`: bookings referencing `user` and `slot`, storing an embedded `slotSnapshot` so booking history remains readable even as slot state changes.

## Auth, RBAC & Ownership
- JWT authentication protects private endpoints (`/auth/me`, booking actions, staff slot creation).
- Role guards enforce `CLINIC_STAFF` permissions for slot creation while service-level ownership checks return `403 Forbidden` if a patient attempts to read or cancel another patient's appointment.

## Key Runtime & Deployment Fixes
- **CORS Hardening:** Parsed `CORS_ORIGIN` as a trimmed comma-separated list in `main.ts`, kept loopback allowances for local dev outside production, enabled credentials, and returned `204` on `OPTIONS` preflight before guards/filters.
- **Production Build Dependencies:** Used `npm install --include=dev && npm run build` on Render for `apps/api` so `nest build` succeeds even with `NODE_ENV=production`.
- **SPA Routing:** Added a `/* -> /index.html` Rewrite rule on the Render static site to eliminate `404` responses on direct reloads of `/login`, `/slots`, and `/bookings`.

## Verification & Limitations
- Verified locally and in production: login for both roles, filtered/paginated slot queries, booking with `slotSnapshot`, cancellation reopening slots, staff slot creation, Swagger docs, and `403` ownership checks.
- **Known limits:** Free-tier hosting can experience cold starts; synthetic seed data is for demonstration only; no EHR integration, payments, or clinical triage.
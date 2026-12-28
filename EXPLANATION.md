# SlotCare Build Log

## Step 1: Skeleton & Baseline
- Created `feat/step-1-skeleton` branch with monorepo layout (`apps/api` NestJS, `apps/web` React + Vite + TypeScript).
- Added `.gitignore` and `.env.example` templates with no secrets or real user data.
- Verified both `nest build` and `vite build` pass before pushing.

## Step 2: Data Model, Validation, Error Envelope & Swagger
- Connected Mongoose asynchronously via `ConfigService` (`MONGODB_URI`).
- Added three timestamped schemas: `users`, `slots`, and `appointments`.
  - **Referenced:** `appointments.slotId` -> `Slot`, `appointments.patientId` -> `User`, `slots.createdBy` -> `User` (normalized so users and slots update independently).
  - **Embedded:** `appointments.slotSnapshot` (`clinicName`, `serviceType`, `startsAt`) so "My Bookings" reads cleanly without extra joins.
- Registered global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) and `AllExceptionsFilter` so every error returns `{ statusCode, message, path, timestamp }`.
- Mounted Swagger at `/api/docs` and added `GET /health` returning `{ status: 'ok' }`.

## Step 3: Authentication & Role-Based Authorisation (C5 & C6 foundation)
- Added `RegisterDto` and `LoginDto` with `class-validator` and Swagger decorators.
- Hashed passwords with `bcrypt` (`10` salt rounds); never return `passwordHash` in API responses.
- Implemented `POST /auth/register` (`201`, `409` on duplicate email), `POST /auth/login` (`200`, `401` on invalid credentials), and `GET /auth/me` (protected by `JwtAuthGuard`).
- Added `JwtStrategy` (`passport-jwt`), `JwtAuthGuard`, `@Roles(...)` decorator, and `RolesGuard` (returning `403` when role doesn't match).
- Wired `AuthModule` into `AppModule`.

## Step 4: Slots & Appointments API + Seed Script (C3, C6, C8, C10)
- Added `SlotsModule` with server-side filtering and pagination (`GET /slots?page=&limit=&serviceType=&status=&clinicName=`) and `CLINIC_STAFF` role enforcement on mutations.
- Added `AppointmentsModule` with `POST /appointments` (404 if missing, 409 if not `OPEN`, writes embedded `slotSnapshot`, sets slot `BOOKED`), `GET /appointments/mine`, and ownership checks (`403 Forbidden`) on `GET /appointments/:id` and `PATCH /appointments/:id/cancel`.
- Added idempotent `src/seed.ts` (builds first, runs `dist/seed.js`) with synthetic `CLINIC_STAFF` and `PATIENT` accounts and 15 clinic slots.

## Step 5: React UI (C7)
- Added `src/lib/api.ts` (Bearer token injection + normalized error handling) and persisted `AuthContext`.
- Added shared `ApiState` component (`loading`, `empty`, `error`, `ready`) and four mobile-first routes (`360px` friendly): `/login`, `/slots`, `/slots/:id`, and `/bookings`.
- Supported server-side filtering/pagination on `/slots`, staff slot creation, booking with notes, and booking cancellation.

## Step 6: Tests (C9)
- Added 6 Vitest unit tests in `src/appointments/appointments.service.spec.ts` covering missing/unavailable slot errors, snapshot creation, read ownership (`403`), cancellation, and cancellation ownership (`403`).
- Added `test/appointments.e2e-spec.ts` covering auth, slot creation, paginated/filtered listing, booking, and cross-user `403` enforcement (gated on `SLOTCARE_TEST_MONGODB_URI` / `MONGODB_URI` with scoped cleanup).

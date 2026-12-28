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

# Kokan Job Connect — System Architecture

## 1. High-Level Architecture
Kokan Job Connect uses a unified client-server architecture:
- **Central Backend (`Admin-Panel/backend`):** NestJS REST API with Swagger/OpenAPI, Prisma ORM, JWT Auth + Refresh Token Rotation, RBAC Guards, and Audit Logging.
- **Central Database (`Admin-Panel/database`):** PostgreSQL managed via Prisma schema, migrations, and seed scripts.
- **Admin Frontend (`Admin-Panel/frontend`):** Next.js (TypeScript + Tailwind CSS) consuming the central NestJS API.
- **Mobile Application (`Mobile-Application`):** React Native (Expo + Expo Router + TypeScript) consuming the exact same central NestJS API.

## 2. Database Relationships (Core)
- `User` (1:1) ↔ `JobSeekerProfile`
- `User` (1:1) ↔ `EmployerProfile`
- `EmployerProfile` (1:N) ↔ `Job`
- `Category` (1:N) ↔ `Job`
- `Location` (1:N) ↔ `Job`
- `Job` (1:N) ↔ `Application` ↔ (N:1) `JobSeekerProfile` (Unique constraint on `[jobId, jobSeekerId]`)
- `Job` (1:N) ↔ `SavedJob` ↔ (N:1) `JobSeekerProfile`
- `User` (1:N) ↔ `Notification`, `DeviceToken`, `RefreshToken`, `AuditLog`, `Report`

## 3. Authentication & Authorization
- **Access Token:** Short-lived JWT (e.g., 15m) signed with `JWT_ACCESS_SECRET`.
- **Refresh Token:** Long-lived opaque/JWT token stored hashed in `RefreshToken` table, rotated on every `/auth/refresh` call.
- **RBAC:** `@Roles(...)` decorator + `RolesGuard` enforced server-side on all protected routes.

## 4. API Communication & Error Handling
- Base prefix: `/api/v1`
- Standardized JSON responses and structured HTTP exception filters.
- Pagination via `?page=1&limit=20` returning `{ data, meta: { total, page, limit, totalPages } }`.
- Swagger docs available at `/api/docs`.

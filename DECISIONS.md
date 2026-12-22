# Kokan Job Connect — Architectural & Product Decisions

## DEC-001: Unified Monorepo Structure
- **Decision:** Keep `Admin-Panel/` (with `frontend/`, `backend/`, `database/`, `documentation/`) and `Mobile-Application/` under `Kokan-Job-Connect/`.
- **Reason:** Enforces a single shared NestJS backend and central PostgreSQL database for both clients.

## DEC-002: Prisma ORM with Central Schema in `Admin-Panel/database`
- **Decision:** Place `schema.prisma`, migrations, and `seed.ts` in `Admin-Panel/database/prisma/` and reference it from `Admin-Panel/backend`.
- **Reason:** Keeps database governance centralized and cleanly separated from application code.

## DEC-003: JWT + Refresh Token Rotation
- **Decision:** Use short-lived JWT access tokens with database-backed refresh token rotation.
- **Reason:** Provides secure session management for both mobile (offline/slow network friendly) and web admin panel.

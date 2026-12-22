# Kokan Job Connect

Local Employment, Recruitment, and Services Platform for **Raigad district** and the **Konkan region**, Maharashtra, India.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Project Architecture](#2-project-architecture)
- [3. Prerequisites](#3-prerequisites)
- [4. Initial Setup](#4-initial-setup)
- [5. How to Run the Complete Project](#5-how-to-run-the-complete-project)
- [6. Accessing the Applications](#6-accessing-the-applications)
- [7. Database and Default Admin Setup](#7-database-and-default-admin-setup)
- [8. Troubleshooting](#8-troubleshooting)
- [9. Development Workflow](#9-development-workflow)
- [10. Important Development Notes](#10-important-development-notes)
- [Additional Documentation](#additional-documentation)

---

## 1. Project Overview

### What is Kokan Job Connect?
Kokan Job Connect is a full-stack regional employment and recruitment platform built specifically for **Raigad district** and the **Konkan region** of Maharashtra. It connects local job seekers with regional employers while giving platform administrators tools to moderate job listings and manage the ecosystem.

### Main Purpose & Features
- **Job Discovery & Applications:** Job seekers can browse local job listings by Raigad taluka and job category, save jobs, and apply.
- **Employer Recruitment:** Employers can post job openings, manage listings, and review applications.
- **Admin Moderation & Analytics:** Administrators can monitor platform activity, review pending job posts, and approve or moderate listings.
- **Multilingual Support:** The mobile application supports English, Marathi, and Hindi (`Mobile-Application/constants/i18n.ts`).
- **Role-Based Access Control (RBAC):** Server-side role enforcement (`RolesGuard`) with JWT access tokens and refresh-token rotation.

### Purpose of the Mobile Application (`Mobile-Application/`)
The mobile app is the primary interface for **Job Seekers** and **Employers**. Built with React Native and Expo, it allows users to sign in, browse jobs, and interact with the platform on Android (or iOS/Web via Expo).

### Purpose of the Admin Panel (`Admin-Panel/`)
The web-based Admin Panel is used by **Super Admins / Administrators** to log in, view dashboard metrics, and moderate pending job postings before or after they go live.

### Technology Stack
| Layer | Technology |
| :--- | :--- |
| **Database** | PostgreSQL + Prisma ORM (`^6.1.0`) |
| **Backend API** | NestJS (`^10.4.15`), TypeScript, Swagger/OpenAPI, Helmet, Passport JWT |
| **Admin Frontend** | Next.js (`^15.1.0`), React (`^19.0.0`), TypeScript, Tailwind CSS, Lucide Icons |
| **Mobile App** | React Native (`0.76.5`), Expo (`~52.0.0`), Expo Router (`~4.0.0`), TypeScript |

---

## 2. Project Architecture

The repository is organized into two primary application folders: `Admin-Panel/` and `Mobile-Application/`.

```text
Kokan-Job-Connect/
├── Admin-Panel/
│   ├── database/          # PostgreSQL Prisma schema, migrations, and seed scripts
│   ├── backend/           # Central NestJS REST API (shared by Web & Mobile)
│   ├── frontend/          # Next.js Admin Panel web application
│   └── documentation/     # Additional admin/project docs
├── Mobile-Application/    # Expo (React Native) mobile application
├── ARCHITECTURE.md
├── DECISIONS.md
├── DEVELOPMENT_STATUS.md
├── PRODUCT_REQUIREMENTS.md
├── PROJECT_CONTEXT.md
└── README.md
```

### Folder Responsibilities
- **`Admin-Panel/database/`**: Houses `prisma/schema.prisma`, database migration history, and `prisma/seed.ts` for seeding Raigad district talukas, initial categories, and the Super Admin account.
- **`Admin-Panel/backend/`**: The central **NestJS** REST API (`http://localhost:4000/api/v1`). It handles authentication (`/auth`), jobs (`/jobs`), applications (`/applications`), admin moderation (`/admin`), catalog data (`/catalog`), and notifications (`/notifications`).
- **`Admin-Panel/frontend/`**: The **Next.js** Admin Panel (`http://localhost:3000`). It communicates with the NestJS backend for admin login, dashboard stats, and job moderation.
- **`Mobile-Application/`**: The **Expo / React Native** mobile app. It communicates with the **exact same NestJS backend** via `services/api.ts` using `EXPO_PUBLIC_API_URL`.

### Shared Backend & Database Communication
Both `Admin-Panel/frontend` and `Mobile-Application` are **stateless clients** that talk to the single **NestJS Backend** (`Admin-Panel/backend`) over HTTP/JSON (`/api/v1`). Only the NestJS backend connects directly to **PostgreSQL** via Prisma.

---

## 3. Prerequisites

Install the following tools on your Windows machine before starting:

- **Node.js (LTS, v20+ recommended) & npm**: Required for all four sub-projects.
- **PostgreSQL (v15+ recommended)**: Local database server running on port `5432` (default).
- **Git**: For cloning the repository and version control.
- **VS Code** (recommended): Code editor with TypeScript/Prisma/ESLint support.
- **Expo Go** (on your Android/iOS phone) or **Android Studio Emulator**: Required to run and test `Mobile-Application/`.

---

## 4. Initial Setup

### 1. Clone the Repository
```powershell
git clone <your-repository-url>
cd "Kokan Connect"
```

### 2. Install Dependencies in Every Project Folder
Run `npm install` in each of the four project directories:

```powershell
# 1. Database
cd Admin-Panel\database
npm install

# 2. Backend
cd ..\backend
npm install

# 3. Admin Frontend
cd ..\frontend
npm install

# 4. Mobile Application
cd ..\..\Mobile-Application
npm install
```

### 3. Create Environment Files from `.env.example`
Each project folder has a `.env.example` file. Copy each one to `.env` (or `.env.local` where appropriate, though `.env` works for all four):

```powershell
Copy-Item Admin-Panel\database\.env.example Admin-Panel\database\.env
Copy-Item Admin-Panel\backend\.env.example Admin-Panel\backend\.env
Copy-Item Admin-Panel\frontend\.env.example Admin-Panel\frontend\.env
Copy-Item Mobile-Application\.env.example Mobile-Application\.env
```

### 4. Configure PostgreSQL and `DATABASE_URL`
1. Ensure PostgreSQL is running and create a database named `kokan_job_connect` (e.g., via pgAdmin or `psql`):
   ```sql
   CREATE DATABASE kokan_job_connect;
   ```
2. Update `DATABASE_URL` in **both** `Admin-Panel\database\.env` and `Admin-Panel\backend\.env`:
   ```env
   DATABASE_URL="postgresql://<postgres-user>:<postgres-password>@localhost:5432/kokan_job_connect?schema=public"
   ```
3. In `Admin-Panel\database\.env`, also set strong values for:
   - `SUPER_ADMIN_PHONE`
   - `SUPER_ADMIN_EMAIL`
   - `SUPER_ADMIN_PASSWORD` (required by `seed.ts`)
4. In `Admin-Panel\backend\.env`, replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random strings.

### 5. Configure Backend, Admin Frontend, and Mobile API URLs
- **Backend (`Admin-Panel\backend\.env`)**:
  - `PORT=4000`
  - `CORS_ORIGINS="http://localhost:3000,http://localhost:8081"` (add your LAN Expo URL if testing on a physical device).
- **Admin Frontend (`Admin-Panel\frontend\.env`)**:
  - `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
- **Mobile Application (`Mobile-Application\.env`)**:
  - For emulator/web: `EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1`
  - For a **physical Android device** on the same Wi-Fi, replace `localhost` with your computer's LAN IP (e.g., `http://192.168.1.10:4000/api/v1`).

### 6. Run Prisma Migrations & Seed Scripts
From `Admin-Panel\database`:

```powershell
cd Admin-Panel\database
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Also generate the Prisma client in `Admin-Panel\backend`:

```powershell
cd ..\backend
npm run prisma:generate
```

---

## 5. How to Run the Complete Project

> **Important:** Run each service in its **own separate PowerShell terminal** so you can monitor logs independently.

### Step 1: Start PostgreSQL Database
Ensure the PostgreSQL Windows service is running (usually starts automatically). You can verify or start it in PowerShell (Run as Administrator if needed):
```powershell
Get-Service -Name postgresql*
# If stopped:
Start-Service -Name postgresql*
```

### Step 2: Start the NestJS Backend API
Open **Terminal 1** in `Admin-Panel\backend`:
```powershell
cd Admin-Panel\backend
npm run start:dev
```

### Step 3: Start the Next.js Admin Panel
Open **Terminal 2** in `Admin-Panel\frontend`:
```powershell
cd Admin-Panel\frontend
npm run dev
```

### Step 4: Start the Expo Mobile Application
Open **Terminal 3** in `Mobile-Application`:
```powershell
cd Mobile-Application
npm start
```
*(You can also run `npm run android`, `npm run ios`, or `npm run web`.)*

---

## 6. Accessing the Applications

| Service | URL / Access Method |
| :--- | :--- |
| **Backend API Base** | `http://localhost:4000/api/v1` |
| **Swagger API Docs** | `http://localhost:4000/api/docs` |
| **Admin Panel (Next.js)** | `http://localhost:3000` |
| **Expo Dev Server** | `http://localhost:8081` (or scan the QR code in Terminal 3 with **Expo Go**) |

### Connecting a Physical Android Device via LAN IP
1. Ensure your phone and computer are on the **same Wi-Fi network**.
2. Find your computer's IPv4 address in PowerShell:
   ```powershell
   ipconfig
   ```
   Look for `IPv4 Address` under your active Wi-Fi adapter (e.g., `192.168.1.25`).
3. Update `Mobile-Application\.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.25:4000/api/v1
   ```
4. Restart the Expo server (`npm start`) and scan the QR code using **Expo Go** on Android.

---

## 7. Database and Default Admin Setup

- **Database Creation:** Create `kokan_job_connect` in PostgreSQL before running migrations.
- **Migrations:** `npm run prisma:migrate` (runs `prisma migrate dev`) applies `Admin-Panel/database/prisma/schema.prisma` to your local database.
- **Seed Data:** `npm run prisma:seed` (runs `tsx prisma/seed.ts`) populates:
  - All 15 **Raigad district talukas** (Alibag, Panvel, Pen, Karjat, Khalapur, Roha, Mahad, Mangaon, Murud, Poladpur, Shrivardhan, Sudhagad, Tala, Uran, Mhasla).
  - Initial job categories.
  - The initial **Super Admin** user.
- **Super Admin Credentials:** `seed.ts` reads `SUPER_ADMIN_PHONE`, `SUPER_ADMIN_EMAIL`, and `SUPER_ADMIN_PASSWORD` from `Admin-Panel/database/.env`. It will throw an error if `SUPER_ADMIN_PASSWORD` is missing. Never commit real credentials to Git.

---

## 8. Troubleshooting

- **PostgreSQL service not running:**
  Run `Get-Service -Name postgresql*` in PowerShell and start the service, or open `services.msc` and start PostgreSQL.
- **Database connection errors (`P1001` / `ECONNREFUSED`):**
  Verify PostgreSQL is listening on port `5432`, the `kokan_job_connect` database exists, and `DATABASE_URL` in both `Admin-Panel/database/.env` and `Admin-Panel/backend/.env` has the correct username/password.
- **Port already in use (`EADDRINUSE` on `4000`, `3000`, or `8081`):**
  Find and stop the process using the port, or change `PORT` in `Admin-Panel/backend/.env`.
- **Missing environment variables:**
  Ensure `.env` files exist in `Admin-Panel/database/`, `Admin-Panel/backend/`, `Admin-Panel/frontend/`, and `Mobile-Application/`.
- **Prisma migration or seed errors:**
  Ensure `SUPER_ADMIN_PASSWORD` is set in `Admin-Panel/database/.env` before running `npm run prisma:seed`. Run `npm run prisma:generate` in both `Admin-Panel/database` and `Admin-Panel/backend` after schema changes.
- **Backend API connection failures (CORS or 404):**
  Verify the backend is running on port `4000`, `NEXT_PUBLIC_API_URL` / `EXPO_PUBLIC_API_URL` includes `/api/v1`, and `CORS_ORIGINS` in `Admin-Panel/backend/.env` includes your frontend origin.
- **Mobile app unable to connect to the computer:**
  `localhost` on a physical phone refers to the phone itself. Use your computer's LAN IPv4 address in `Mobile-Application/.env` and ensure Windows Firewall allows incoming connections on port `4000`.
- **Dependency installation errors:**
  Delete `node_modules` and `package-lock.json` in the affected folder and re-run `npm install`.

---

## 9. Development Workflow

1. **Pull latest changes:**
   ```powershell
   git pull origin main
   ```
2. **Install any new dependencies:**
   Run `npm install` in any folder where `package.json` changed, and run `npm run prisma:migrate` if `schema.prisma` changed.
3. **Run the applications:**
   Start PostgreSQL, Backend, Admin Frontend, and Mobile App in separate terminals.
4. **Make & test changes:**
   - Backend unit/e2e tests: `npm test` / `npm run test:e2e` in `Admin-Panel/backend`.
   - Build checks: `npm run build` in `Admin-Panel/backend` and `Admin-Panel/frontend`.
5. **Commit and push safely:**
   ```powershell
   git status
   git add <files>
   git commit -m "feat: describe your change"
   git push origin <your-branch>
   ```

---

## 10. Important Development Notes

- **Database Choice:** PostgreSQL with Prisma ORM is used for relational integrity (unique constraints on applications/saved jobs, audit logs, and token rotation). Do not switch databases.
- **Shared Backend API:** Both the Admin Panel and Mobile App share `Admin-Panel/backend`. Keep API contracts backward-compatible.
- **Environment Variables:** Store secrets and URLs only in `.env` files inside each respective folder.
- **Never Commit:** `node_modules/`, `.env`, `.env.local`, `dist/`, and `.next/` must remain untracked in Git.
- **Protecting Production Data:** Never run `prisma migrate reset` or destructive seed scripts against a production database.

---

## Additional Documentation

- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)
- [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md)
- [DECISIONS.md](./DECISIONS.md)

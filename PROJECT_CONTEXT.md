# Kokan Job Connect — Project Context

**Product:** Kokan Job Connect  
**Short Name:** Kokan Connect  
**Category:** Local Employment, Recruitment and Services Platform  
**Initial Market:** Raigad district, Maharashtra, India  
**Expansion:** Konkan region and subsequently Maharashtra  

---

## 1. Product Vision
Build a reliable digital platform connecting local job seekers, employers, businesses, and workers. The platform makes finding employment and hiring local talent easier, accessible, and trustworthy, designed for real-world users including people with limited technical experience and slower internet connections.

Kokan Job Connect is a regional employment ecosystem that will grow into a trusted platform for local opportunities.

## 2. Target Audience & Core User Groups
1. **Job Seekers:** People searching for local employment across Raigad and Konkan.
2. **Employers:** Local businesses, shops, factories, hospitality, and individuals looking for workers.
3. **Administrators:** Platform moderators and operators managing, verifying, and monitoring the ecosystem.
4. **Local Service Providers (Planned Future Module):** Electricians, plumbers, mechanics, carpenters, painters, etc.

## 3. Business Objectives
- Connect local talent with local employers in Raigad district first.
- Ensure trust and safety via employer/job moderation before public listing.
- Provide multilingual accessibility (English, Marathi, Hindi).
- Maintain a single unified backend and central PostgreSQL database serving both the Admin Panel and Mobile Application.

## 4. Core Features
- **Job Seeker:** Registration/auth, profile (education, skills, experience, preferred locations), job browsing, keyword search, filtering (category, salary, location, job type), job details, apply, save jobs, track applications, notifications.
- **Employer:** Registration, business profile, submit job vacancies (pending moderation), manage postings, view applicants, shortlist candidates, update application statuses, pause/close vacancies, notifications.
- **Administration:** Dashboard & analytics, user/employer/job seeker management, job approval/moderation, applications overview, categories & locations management, complaints/reports, notifications, admin accounts & permissions, audit logs, platform settings.

## 5. Branding Guidelines
- **Official Visual Assets (References):**
  - Logo: `kokan_job_connect_circular_transparent.webp` (Note: Not found in initial workspace; must be supplied/placed in `Mobile-Application/assets/` and `Admin-Panel/frontend/public/`).
  - Splash Screen: `Kokan Job Connect Coastal Splash Screen.webp` (Note: Not found in initial workspace; must be supplied).
- **Color Palette:**
  - Navy Blue (`#0B2545` / `#13315C`) — primary trust & authority
  - Ocean Blue (`#134074` / `#1D6FA5`) — Konkan coastal identity
  - White (`#FFFFFF` / `#F8FAFC`) — clarity & readability
  - Orange & Golden Yellow (`#F59E0B` / `#EA580C`) — warmth, action, local energy
  - Subtle Natural Green (`#16A34A` / `#15803D`) — growth, verified/selected states
- **Design Principles:**
  - Admin Panel: Restrained, enterprise-oriented, data-dense yet clean.
  - Mobile App: Welcoming, accessible, low-bandwidth friendly, clear typography and touch targets.

## 6. Agreed Technical Stack
- **Mobile Application:** React Native, Expo, Expo Router, TypeScript.
- **Admin Frontend:** Next.js (App Router), TypeScript, Tailwind CSS.
- **Backend API:** Node.js, NestJS, REST APIs, Swagger/OpenAPI.
- **Database:** PostgreSQL with Prisma ORM and migrations.
- **Authentication:** JWT access tokens + refresh-token rotation + server-side RBAC.
- **Notifications:** Firebase Cloud Messaging (FCM) structure.
- **Storage:** Private object storage abstraction for documents/media.

## 7. Future Expansion Plans
- Local service providers directory (electricians, plumbers, mechanics, carpenters, painters).
- Employer subscriptions and featured vacancies.
- Advanced candidate-job matching.
- Expansion to Ratnagiri, Sindhudurg, Palghar, Thane, and rest of Maharashtra.

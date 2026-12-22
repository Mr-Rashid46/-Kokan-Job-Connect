# Kokan Job Connect — Product Requirements

## 1. Functional Requirements

### 1.1 Authentication & User Management
- Users register/login via phone/email and password (with OTP-ready structure and rate limiting).
- Roles: `JOB_SEEKER`, `EMPLOYER`, `ADMIN`, `MODERATOR`, `SUPER_ADMIN`.
- Refresh-token rotation and secure session invalidation on logout.
- Server-side role and permission enforcement on all protected endpoints.

### 1.2 Job Seeker Experience
- Create/update profile: full name, phone, email, bio, education, skills, experience, preferred districts/talukas.
- Browse approved, active jobs with pagination.
- Search by keyword (title, description, company).
- Filter by category, salary range, district/taluka, and employment type.
- View full job details.
- Apply to a job (prevent duplicate applications).
- Save/unsave jobs.
- Track application status: `APPLIED` → `UNDER_REVIEW` → `SHORTLISTED` → `INTERVIEW_CONTACTED` → `SELECTED_HIRED` (plus `REJECTED`, `WITHDRAWN`).
- Receive notifications on application status changes.

### 1.3 Employer Experience
- Register and create/update business profile (company name, industry, description, location, contact).
- Submit job vacancies (title, description, category, district, taluka, village, pincode, salary min/max, payment frequency, employment type, skills, experience, education, vacancies count, working hours, deadline).
- Newly submitted jobs enter `PENDING_APPROVAL` status.
- Manage own postings (edit, pause, close).
- View applicants for own jobs and update application statuses.
- Receive notifications on new applications and job approvals.

### 1.4 Administration & Moderation
- Dashboard with real database-backed statistics (users, employers, pending jobs, active jobs, applications).
- Moderate pending jobs: Approve (`ACTIVE`) or Reject (`REJECTED` with reason).
- Manage users, employers, job seekers (activate/suspend/verify).
- View all applications.
- Manage Categories and Locations (District, Taluka, Village, Pincode).
- Handle Complaints/Reports.
- Manage Admin accounts, roles/permissions, audit logs, and platform settings.

### 1.5 Localization
- Centralized i18n support for **English (`en`)**, **Marathi (`mr`)**, and **Hindi (`hi`)**.

## 2. Non-Functional Requirements
- **Performance:** Lightweight payloads, paginated lists, indexed database queries for slower mobile networks.
- **Security:** Input validation (DTOs), rate limiting, bcrypt password hashing, JWT + refresh token rotation, no secrets in client bundles, audit logging for admin actions.
- **Reliability:** Database transactions for critical writes (e.g., job application, moderation), structured error responses.
- **Maintainability:** Clean modular NestJS architecture, shared API contracts, TypeScript strictness.

<p align="center">
  <img src="./docs/assets/readme-banner.png" alt="AI-Powered HR Management & Recruitment System — JMK Group" width="100%" />
</p>

<h1 align="center">AI-Powered HR Management & Recruitment System</h1>

<p align="center">
  <strong>End-to-end HRIS & Applicant Tracking System (ATS) powered by Hybrid AI CV Extraction, Trello-Style Kanban Pipeline, Direct Public Career Portal, Google Sheets Sync, and an Authenticated AI Telegram Bot.</strong>
</p>

<p align="center">
  <a href="https://laravel.com"><img src="https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=white" alt="Laravel 13" /></a>
  <a href="https://php.net"><img src="https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat-square&logo=php&logoColor=white" alt="PHP 8.3+" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" /></a>
  <a href="https://inertiajs.com"><img src="https://img.shields.io/badge/Inertia.js-v3-9553E9?style=flat-square&logo=inertia&logoColor=white" alt="Inertia v3" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://neon.tech"><img src="https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=flat-square&logo=postgresql&logoColor=0B172A" alt="Neon PostgreSQL" /></a>
  <a href="https://www.cloudflare.com/developer-platform/r2/"><img src="https://img.shields.io/badge/Cloudflare-R2-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare R2" /></a>
  <a href="https://pestphp.com"><img src="https://img.shields.io/badge/Pest_Tests-67%2F67_Passing-047857?style=flat-square" alt="67 Pest Tests Passing" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0B172A?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#problem--solution">Problem & Solution</a> ·
  <a href="#key-features">Key Features</a> ·
  <a href="#visual-showcase">Showcase</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#role-based-access-control-rbac">RBAC</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#project-team--pplg-k2-1">Team</a>
</p>

---

## Problem & Solution

Traditional HR and recruitment workflows often suffer from scattered candidate files, manual CV screening bottlenecks, and out-of-sync spreadsheets. This platform unifies the entire hiring and employee lifecycle into a single **Single Source of Truth**.

> **Project Scenario:** Built as a Final Project (_Proyek Akhir_) by **PPLG K2-1**, the system is modeled around **PT Jaya Mandiri Konstruksi (JMK Group)** — a simulated construction & infrastructure enterprise — to demonstrate realistic corporate portal, recruitment, and HR governance workflows.

| Conventional HR Challenge                                    | AI-HR Management System Solution                                                                                                             |
| :----------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fragmented CVs** buried in email inboxes and local folders | **Direct Public Apply (`/karir`)** & HR batch upload storing PDFs securely in a private **Cloudflare R2** bucket                             |
| **Time-consuming manual CV screening**                       | **Hybrid ATS CV Scanner** (local PDF parser + Vision AI fallback) producing structured data, `0–100` match scores, and skill gap analysis    |
| **Out-of-sync recruitment spreadsheets**                     | **Automated One-Way Google Sheets Sync** across 4 tabs (`Employees`, `Jobs`, `Candidates`, `Applications`) keyed by UUID with full Reconcile |
| **Delayed visibility for HR & Management**                   | **Executive Recharts Dashboard** + **Authenticated AI Telegram Bot** (`@AIHRManagementBot`) with Tool Calling and 2-step confirmation        |
| **Uncontrolled data access & CORS leaks**                    | **Strict 3-Role RBAC + Policies**, disabled self-registration, full Audit Trail (`web` vs `telegram`), and **Same-Origin PDF Stream Proxy**  |

---

## Key Features

- **Dual-Path Portal & Bilingual Company Profile (`GET /`):** Full-width corporate landing page for JMK Group with live **Indonesian / English (`ID | EN`)** language switching, WebP-optimized photography, and real-time sync with `open` job vacancies.
- **Direct Public Apply (`/karir` & `POST /karir/apply`):** Dedicated career portal where applicants browse open positions and submit PDF CVs (`≤ 5 MB`) directly into Cloudflare R2 — protected by `throttle:public-apply`, triggering automatic AI extraction and landing directly in HR's **Melamar** column.
- **Trello-Style Kanban Pipeline & Candidate Workspace:** Interactive 6-stage pipeline (_Melamar, Screening, Wawancara, Penawaran, Diterima, Ditolak_) using `@dnd-kit` drag-and-drop alongside a sortable `@tanstack/react-table` view, **Quick-Preview Drawer**, **Side-by-Side Compare Modal**, **Export CSV**, and **Global Search (`Ctrl+K`)**.
- **Hybrid ATS CV Scanner & Same-Origin Split-View PDF:** Asynchronous `ProcessCvExtractionJob` (`smalot/pdfparser` with 150 DPI `pdftoppm` + Vision AI fallback) followed by `RunAiMatchingJob`. HR reviews the original PDF side-by-side with AI results via an authenticated same-origin stream proxy (`GET /candidates/{candidate}/cv-file`) eliminating Cloudflare R2 CORS blocks.
- **Employee Directory & One-Click Conversion:** Full employee CRUD with `SoftDeletes`, department filters, and one-click conversion from `Hired` applicants into active employees with duplicate prevention and auto-suggested NIP (`EMP-YYYY-XXXX`).
- **Executive Dashboard, Audit Log & Sync Log:** 4 real-time KPI cards, 6-stage Recruitment Funnel & department charts (Recharts), JSON diff Audit Logs (`before_json` / `after_json`), and Google Sheets Sync Logs.
- **Authenticated AI Telegram Bot:** 6-digit account linking (`/link CODE`, 10-min expiry), natural-language queries mapped to verified backend Tool Calling (never raw SQL), candidate disambiguation, and inline `Confirm / Cancel` buttons (5-min expiry).

---

## Visual Showcase

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/preview-portal.webp" alt="Bilingual Public Company Profile" width="100%" />
      <p align="center"><sub><strong>Public Company Profile (ID | EN)</strong> — Full-width editorial portal synced to live open vacancies</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/preview-karir.webp" alt="Direct Public Apply Career Page" width="100%" />
      <p align="center"><sub><strong>Career Portal & Direct Public Apply (/karir)</strong> — Direct PDF CV upload straight into AI pipeline</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/preview-dashboard.webp" alt="Executive HR Dashboard" width="100%" />
      <p align="center"><sub><strong>Executive HR Dashboard</strong> — Real-time KPIs, 6-stage Recruitment Funnel, and department breakdown</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/preview-kanban.webp" alt="Kanban Pipeline & Quick-Preview Drawer" width="100%" />
      <p align="center"><sub><strong>Kanban Pipeline & AI Quick-Preview Drawer</strong> — Drag-and-drop stages, match score, and requirement gaps</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/preview-split-cv.webp" alt="Split-View CV Proxy & Human-in-the-Loop Evaluation" width="100%" />
      <p align="center"><sub><strong>Same-Origin Split-View CV (/cv-file)</strong> — Live PDF viewer via Laravel proxy alongside human-in-the-loop review</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/preview-audit.webp" alt="Audit Log Governance" width="100%" />
      <p align="center"><sub><strong>Audit Log & Governance</strong> — Complete trail across Web App, Public Apply, and Telegram Bot</sub></p>
    </td>
  </tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    subgraph Clients["Access Channels"]
        PUB["Public Portal\n(GET / & /karir)"]
        HR["Internal HR SPA\n(React 19 + Inertia v3)"]
        TG["Telegram Bot\n(@AIHRManagementBot)"]
    end

    subgraph Core["Laravel 13 Application Core"]
        AUTH["Fortify Auth + RBAC\n(Admin / HR / Management)"]
        CTRL["Controllers & Policies\n(Wayfinder Typed Routes)"]
        PROXY["Same-Origin PDF Proxy\n(/candidates/{id}/cv-file)"]
        QUEUE["Laravel Queue Worker\n(Extraction · Matching · Sync)"]
    end

    subgraph Infra["Data, Storage & External AI"]
        DB[("Neon PostgreSQL\n13 Tables · UUID")]
        R2[("Cloudflare R2\nPrivate CV Bucket")]
        AI["AI Engine\n(9Router · Gemini · Nvidia NIM)"]
        GS["Google Sheets API v4\n(4-Tab Upsert & Reconcile)"]
    end

    PUB -->|Direct Apply CV| CTRL
    HR --> AUTH --> CTRL
    HR -->|Authenticated Stream| PROXY --> R2
    TG -->|Webhook Secret| CTRL

    CTRL --> DB
    CTRL -->|Upload PDF| R2
    CTRL -->|Dispatch Jobs| QUEUE

    QUEUE -->|Hybrid Parse / Vision| AI
    QUEUE -->|Update Scores & Logs| DB
    QUEUE -->|One-Way Sync| GS
```

---

## Tech Stack & Data Model

| Layer              | Technology                                                                                                                  | Responsibility                                                                                     |
| :----------------- | :-------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| **Backend & Auth** | Laravel 13 (PHP 8.3+), Laravel Fortify, Laravel Queue (database), Wayfinder                                                 | Business logic, 3-role RBAC, rate limiting, background jobs, webhook, type-safe routing            |
| **Frontend SPA**   | React 19, Inertia.js v3, TypeScript, Tailwind CSS v4, shadcn/ui, `@dnd-kit`, `@tanstack/react-table`, `react-pdf`, Recharts | Bilingual public portal, `/karir` apply flow, Trello Kanban, Compare Modal, charts, Split-View PDF |
| **Database**       | Neon Serverless PostgreSQL (`pgcrypto`, `pgvector`) & SQLite (tests)                                                        | 13 relational tables with UUID domain keys, `SoftDeletes`, audit logs, & job queue                 |
| **Object Storage** | Cloudflare R2 (`league/flysystem-aws-s3-v3`) + Laravel Stream Proxy                                                         | Private PDF CV storage with CORS-free authenticated same-origin streaming                          |
| **AI Engine**      | OpenAI-compatible Client (`9Router` + direct Gemini & Nvidia NIM fallback)                                                  | Hybrid text/vision CV extraction, `0–100` scoring, gap analysis, & Telegram Tool Calling           |
| **Integrations**   | Google Sheets API v4 (`google/apiclient`), Telegram Bot API                                                                 | Automated 4-tab spreadsheet reporting & interactive chat assistant                                 |
| **QA & Tooling**   | Pest PHP, PHPStan, Laravel Pint, Vite+, TypeScript Compiler, Playwright                                                     | 67 feature tests (476 assertions), static analysis, formatting, & live E2E checks                  |

---

## Role-Based Access Control (RBAC)

Public self-registration is disabled (`config/fortify.php`). All internal accounts are provisioned by an Administrator and guarded by `EnsureUserIsActive`, `RoleMiddleware`, and Laravel Policies.

| Role                          | Entry Point    | Capabilities                                                                                                                 | Security Boundaries                                                                    |
| :---------------------------- | :------------- | :--------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| **Administrator (`admin`)**   | `/login`       | Full access: Dashboard, Jobs, Pipeline, CV Review, Employees, User Management, Integrations, Full-Diff Audit Logs, Sync Logs | Cannot deactivate own account; all actions logged                                      |
| **HR Staff (`hr_staff`)**     | `/login`       | Manage Jobs, upload/review CVs, drag-and-drop Kanban stages, Compare candidates, convert `Hired` → Employee, Telegram Bot    | Blocked (`HTTP 403`) on `/users`, Integrations config, Audit Logs, & Sync Logs         |
| **Management (`management`)** | `/login`       | Read-only mode: Executive Dashboard, Jobs, Pipeline, Employee Directory, summary Audit Logs, Telegram stats                  | All write/mutation actions disabled in UI and rejected by Policy (`403`)               |
| **Public Applicant (Guest)**  | `/` & `/karir` | Browse bilingual profile & open jobs, submit direct CV PDF application (`≤ 5 MB`)                                            | Rate-limited (`throttle:public-apply`), strict PDF MIME validation, no internal access |

---

## Getting Started

### Prerequisites

- **PHP 8.3+** with `pdo_pgsql` / `pgsql` (or SQLite for local tests) & **Composer**
- **Node.js 20+** & **npm**
- Optional for scanned PDF vision fallback: `pdftoppm` (`poppler-utils`)

### Installation

```bash
git clone https://github.com/DiaztMF/AI-HR-Management-System.git
cd AI-HR-Management-System

composer install
cp .env.example .env
php artisan key:generate

php artisan migrate --seed
npm install
npm run build
```

### Local Development

Run the Laravel server, Vite dev server, and background queue worker (required for AI CV extraction & Google Sheets sync):

```bash
composer run dev
php artisan queue:work
```

Open `http://127.0.0.1:8000` for the Public Portal or `http://127.0.0.1:8000/login` for the Internal HR Workspace.

### Seeded Demo Accounts

Running `php artisan migrate --seed` creates three demo accounts (password: `password`):

| Role              | Email                 | Password   |
| :---------------- | :-------------------- | :--------- |
| **Administrator** | `admin@hr.local`      | `password` |
| **HR Staff**      | `hr@hr.local`         | `password` |
| **Management**    | `management@hr.local` | `password` |

### Environment Configuration Highlights (`.env.example`)

- **Database (`DB_*`):** Configured for Neon Serverless PostgreSQL (`DB_PGSQL_EMULATE_PREPARES` for PgBouncer) and `:memory:` SQLite for automated tests.
- **Queue (`QUEUE_CONNECTION=database`, `DB_QUEUE_RETRY_AFTER=210`):** Zero-Redis background processing for CV extraction, AI matching, and Sheets sync.
- **Storage (`R2_*`):** Private Cloudflare R2 bucket (`r2` disk in `config/filesystems.php`).
- **AI Engine (`LLM_*`, `GEMINI_API_KEY`, `NVIDIA_NIM_*`):** Multi-tier fallback (`9Router` → Gemini → Nvidia NIM).
- **Integrations (`GOOGLE_*`, `TELEGRAM_*`):** Google Service Account JSON + Spreadsheet ID, Telegram Bot Token, and Webhook Secret (`X-Telegram-Bot-Api-Secret-Token`).

---

## Testing & Quality Checks

Run the full CI verification pipeline (frontend format/lint, TypeScript check, Laravel Pint, PHPStan, and Pest):

```bash
composer run ci:check
```

Or run the Pest test suite directly (**67 passed / 476 assertions**):

```bash
php artisan test --compact
```

---

## Project Team — PPLG K2-1

|   No   | Name                          | Role                           |
| :----: | :---------------------------- | :----------------------------- |
| **01** | **Adib Diabi**                | Frontend Engineer (FE)         |
| **02** | **Diazt Muhammad Firmansyah** | Backend Engineer (BE)          |
| **03** | **Zaidan Hisyam Albatati**    | Quality Control & Testing (QC) |

---

## Architecture & Development Guides

- **[AGENTS.md](./AGENTS.md)** — Repository standards for PHP 8.3+, Laravel 13, Inertia v3, Wayfinder, Pint, and Pest.
- **[docs/prd_ai_hr_management_system.md](./docs/prd_ai_hr_management_system.md)** — Product Requirements Document.
- **[docs/trd_ai_hr_management_system.md](./docs/trd_ai_hr_management_system.md)** — Technical Requirements & Architecture Document.
- **[docs/implementation-plans/00_overview_and_contract.md](./docs/implementation-plans/00_overview_and_contract.md)** — FE/BE parallel workflow, API/TypeScript contracts, and step-by-step plans.

## License

This project is open-sourced software licensed under the [MIT License](LICENSE).

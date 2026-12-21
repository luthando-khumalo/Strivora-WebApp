# Strivora WebApp

Production web application for **Strivora**, built on **Next.js (App Router)** and **TypeScript**, structured around authenticated evaluation and review workflows, server-side route protection, input validation, scoring, and external automation integration (UiPath).

## Architecture Overview

The codebase separates marketing/public pages, session entry, authenticated operational views, and backend route handlers:

- **Route Groups (`app/`)**
  - `(public)/` — Public layout and `/about` page.
  - `login/` — Sign-in UI paired with `app/api/login/route.ts`.
  - `(app)/` — Authenticated workspace shell (`layout.tsx`, dashboard `/`, `evaluations`, `evaluations/[id]`, `reviews`, `reviews/new`, `reviews/[id]`).
  - `api/` — REST/App Router endpoints for `login`, `evaluations`, `evaluations/[id]`.
- **Edge / Request Guard (`middleware.ts`)** — Request-level interception/auth gating prior to route rendering.
- **Domain & Infrastructure Layer (`lib/`)** — Decouples access checks, error normalization, formatting, register/state helpers, review persistence/logic, scoring + tests, status transitions, validation, and UiPath integration from React components.
- **Presentation Layer (`components/`)** — Feature-scoped forms, registers, status views, record detail components, lists, navigation sidebar, and icons.

## Repository Layout

```text
Strivora-WebApp-main/
├── app/
│   ├── (app)/
│   │   ├── evaluations/
│   │   │   ├── [id]/page.tsx
│   │   │   └── page.tsx
│   │   ├── reviews/
│   │   │   ├── [id]/page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── (public)/
│   │   ├── about/page.tsx
│   │   └── layout.tsx
│   ├── api/
│   │   ├── evaluations/
│   │   │   ├── [id]/route.ts
│   │   │   └── route.ts
│   │   └── login/route.ts
│   ├── login/page.tsx
│   ├── globals.css
│   ├── icon.png
│   └── layout.tsx
├── components/
│   ├── EvaluationForm.tsx
│   ├── EvaluationRegister.tsx
│   ├── EvaluationStatus.tsx
│   ├── Icons.tsx
│   ├── ReviewForm.tsx
│   ├── ReviewList.tsx
│   ├── ReviewRecord.tsx
│   └── Sidebar.tsx
├── lib/
│   ├── access.ts
│   ├── errors.ts
│   ├── format.ts
│   ├── register.ts
│   ├── reviews.ts
│   ├── scoring.test.ts
│   ├── scoring.ts
│   ├── status.ts
│   ├── uipath.ts
│   └── validate.ts
├── public/
│   └── brand/
│       ├── logo.png
│       ├── mark.png
│       ├── wordmark-dark.png
│       └── wordmark.png
├── .env.example
├── .gitignore
├── LICENSE
├── middleware.ts
├── next.config.mjs
├── package-lock.json
├── package.json
└── tsconfig.json

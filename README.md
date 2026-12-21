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

Core Modules & Responsibilities
Layer	File	Role
Auth & Guard	middleware.ts, app/api/login/route.ts, lib/access.ts	Request gating, login handling, authorization checks
API Surface	app/api/evaluations/route.ts, app/api/evaluations/[id]/route.ts	Collection and item operations for evaluations
Domain Logic	lib/scoring.ts, lib/reviews.ts, lib/status.ts, lib/register.ts	Scoring engine, review workflows, lifecycle states, register handling
Boundaries	lib/validate.ts, lib/errors.ts, lib/format.ts	Schema/input validation, error shaping, display formatting
Automation	lib/uipath.ts	UiPath API/webhook client and integration boundary
UI Workflows	components/EvaluationForm.tsx, components/ReviewForm.tsx	Primary authoring and mutation surfaces
Local Setup & Operations
Prerequisites
Node.js (LTS recommended) and npm — check package.json for exact engine constraints.
Git configured for https://github.com/luthando-khumalo/Strivora-WebApp.git.
Bootstrap
git clone [https://github.com/luthando-khumalo/Strivora-WebApp.git](https://github.com/luthando-khumalo/Strivora-WebApp.git)
cd Strivora-WebApp
npm ci
Copy-Item .env.example .env.local

Populate .env.local using .env.example as the source of truth. Do not commit local .env files or secrets to GitHub.

Development, Build, and Verification
# Start local development server (http://localhost:3000)
npm run dev

# Run linter
npm run lint

# Create production build
npm run build

# Start production server
npm start

Inspect package.json for the configured test runner command covering lib/scoring.test.ts (for example, npm test).

Quick Code Snippets (Git & Workflow)
# Push future changes after editing files
git add .
git commit -m "Describe your update"
git push

# Pull latest changes from main
git pull

# Create a feature branch
git checkout -b feat/your-scope
Engineering & Security Notes
Validation & Error Contracts: Keep lib/validate.ts and lib/errors.ts as the single boundary for API payloads in app/api/** so client and UiPath callers receive consistent status codes and failure shapes.
UiPath Resilience: Treat lib/uipath.ts calls as external I/O—enforce timeouts, idempotency where applicable, and explicit failure states in EvaluationStatus.tsx and lib/status.ts.
Auth & Session Hygiene: Confirm cookie flags (HttpOnly, Secure, SameSite), CSRF posture, and middleware.ts matcher exclusions before deploying behind HTTPS.
Asset & Bundle Discipline: Review app/globals.css and public/brand/* assets for size and unused styles during release checks.
Contributing & Release Workflow
Branch off an up-to-date main: git checkout -b feat/<scope>
Keep changes scoped across app/, components/, and lib/, updating unit tests alongside lib/scoring.ts.
Run lint, build, and tests before opening a Pull Request against main.
License

See LICENSE.

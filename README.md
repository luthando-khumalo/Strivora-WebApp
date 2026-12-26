# Strivora WebApp

Strivora is a South African bid evaluation platform. This repository is its web app: procurement consultants record a tender and its bids, get an instant preliminary score, and submit the evaluation to an [UiPath](https://www.uipath.com/) automation for formal scoring, reviewer sign-off and an emailed report.

> **Status: pilot.** Access is controlled by a single shared access code, and reviews and the evaluation register are stored in the browser. See [Known limitations](#known-limitations) before onboarding real clients.

**Strivora does the calculating. People make the decisions.**

## Features

- **Bid register and preliminary scoring**: price and specific-goals points under the **80/20** or **90/10** preference point system, ranked instantly in the browser.
- **Matters for attention**: equal total points, abnormally low prices and negative price points are flagged for the reviewer, never resolved automatically.
- **Non-responsive bids**: listed separately, each with a mandatory reason.
- **UiPath-backed evaluation**: the web app starts a job in UiPath Orchestrator and tracks it through *Submitted → Scoring in progress → Awaiting sign-off → Completed*. The official result is always the one calculated and approved in UiPath.
- **Evaluation register**: a per-browser list of evaluations started on this device.
- **Contractor performance reviews**: a structured seven-criteria review (quality, time, cost, health and safety, site management, contract administration, specific goals) with an overall score, a reappointment recommendation and completion variance.
- **Public About page** describing the service, at `/about`.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Language | TypeScript 5 (strict) |
| Automation | UiPath Orchestrator (OAuth client credentials) |
| Tests | Node's built-in test runner |

## Getting started

### Prerequisites

- Node.js 22.6 or later (the test script relies on `--experimental-strip-types`)
- npm
- For real evaluations: a UiPath Automation Cloud tenant with the scoring process deployed (see [UiPath setup](#uipath-setup))

### Install and run

```bash
git clone https://github.com/luthando-khumalo/Strivora-WebApp.git
cd Strivora-WebApp
npm ci
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
```

Fill in `.env.local` (see [Configuration](#configuration)), then start the dev server:

```bash
npm run dev
```

Open <http://localhost:3000> and sign in with the value you set for `STRIVORA_ACCESS_CODE`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm test` | Run the scoring unit tests (`lib/scoring.test.ts`) |

## Configuration

All settings live in environment variables. `.env.example` is the source of truth; never commit `.env` or `.env.local`.

| Variable | Purpose |
| --- | --- |
| `STRIVORA_ACCESS_CODE` | **Required.** The shared sign-in code. Use a long random value. If it is unset, the app refuses all requests (fail closed). |
| `STRIVORA_SHOW_ERRORS` | Show technical error details on screen during setup. Set to `false` or remove before clients use the app. |
| `UIPATH_ORG` | Your organisation's URL name (the part after `cloud.uipath.com/`). |
| `UIPATH_TENANT` | Tenant name. Defaults to `DefaultTenant`. |
| `UIPATH_BASE_URL` | Defaults to `https://cloud.uipath.com`. |
| `UIPATH_CLIENT_ID` / `UIPATH_CLIENT_SECRET` | Credentials of a confidential External Application (Admin > External Applications). |
| `UIPATH_SCOPES` | Application scopes. Defaults to `OR.Jobs OR.Execution.Read OR.Folders.Read`. |
| `UIPATH_FOLDER` | Orchestrator folder where the process is deployed. Defaults to `Shared`. |
| `UIPATH_PROCESS_NAME` | Exact process name in Orchestrator > Processes (`.env.example` uses `BidScoreReader`). |
| `UIPATH_RUNTIME_TYPE` | Optional. Only set it if StartJobs complains about the runtime (for example Serverless). |

### UiPath setup

1. Create a confidential **External Application** with the application scopes above and copy its client ID and secret into `.env.local`.
2. Deploy the scoring process to the folder named in `UIPATH_FOLDER`.
3. Make sure the process's input arguments match what `app/api/evaluations/route.ts` sends: `tenderRef`, `pointSystem`, `bidsJson` (a JSON string of the bids) and `consultEmail`.

The UiPath client secret is only ever read by `lib/uipath.ts`, which is marked `server-only`, so it cannot be bundled into client code.

## How an evaluation flows

1. The consultant enters the tender reference, point system, report email and bids in `EvaluationForm`.
2. `lib/scoring.ts` computes a **preview** in the browser. It mirrors the "Score bids" step in the UiPath flow.
3. On submit, the browser calls `POST /api/evaluations`. The payload is checked by `lib/validate.ts`, then `lib/uipath.ts` starts a job and returns its ID.
4. `EvaluationStatus` polls `GET /api/evaluations/:id`. `lib/status.ts` translates the Orchestrator job state into consultant-friendly stages.
5. After reviewer sign-off in UiPath, the evaluation report is emailed to the consultant.

### Scoring rules (preview)

- Price points: `priceMax × (1 − (price − lowestAcceptablePrice) / lowestAcceptablePrice)`, where `priceMax` is 80 (80/20) or 90 (90/10). Prices are VAT-inclusive.
- Specific-goals points are capped at 20 (80/20) or 10 (90/10).
- Non-responsive bids are excluded from ranking and listed with their reason.
- Bids priced below 70% of the median are flagged as possibly abnormally low; equal totals are flagged as ties.

### Validation limits

At most 50 bids per evaluation, a tender reference of up to 60 characters, bidder names up to 120 characters, and a required reason for every non-responsive bid.

## Project structure

```text
app/
├── (public)/        Public layout and /about
├── (app)/           Authenticated workspace: dashboard, evaluations, reviews
├── api/
│   ├── login/       Sign in (POST) and sign out (DELETE)
│   └── evaluations/ Start an evaluation (POST) and read job status ([id], GET)
└── login/           Sign-in page
components/          Forms, registers, status views, sidebar, icons
lib/
├── access.ts        Access-code cookie token (SHA-256 hash)
├── scoring.ts       Preview scoring engine (+ scoring.test.ts)
├── status.ts        Job state → consultant-facing stage
├── uipath.ts        Server-only Orchestrator client
├── validate.ts      Request validation
├── errors.ts        Public-safe error messages
├── register.ts      Browser-stored evaluation register
├── reviews.ts       Contractor review model, scoring and storage
└── format.ts        Display formatting
middleware.ts        Auth gate for every route except the public ones
public/brand/        Logos and wordmarks
```

## Security notes

- **Fail-closed gate**: `middleware.ts` returns `503` for everything if `STRIVORA_ACCESS_CODE` is not set. Unauthenticated API calls get `401`; page requests are redirected to `/login`. Only `/login`, `/about`, `/api/login` and static brand assets are public.
- **Session cookie**: stores a SHA-256 hash of the access code (never the code itself), `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS, valid for 12 hours.
- **Error handling**: technical UiPath detail stays in server logs. Clients get messages from `lib/errors.ts` unless `STRIVORA_SHOW_ERRORS=true`.
- **Before going live**: turn off `STRIVORA_SHOW_ERRORS`, serve over HTTPS, and use a long random access code.

## Known limitations

- **Single shared access code.** There are no per-user accounts, so there is no audit trail of who did what. `lib/access.ts` notes that this should be replaced (for example with Clerk or Supabase Auth) before onboarding several clients.
- **Browser-only storage.** The evaluation register and contractor reviews live in `localStorage` for this pilot. They are not shared across devices or users and can be cleared with the browser's data.
- **Preview is not the official result.** The in-browser score is a convenience. The result that counts is the one calculated and signed off in UiPath.
- **Test coverage is limited to scoring.** `npm test` only runs `lib/scoring.test.ts`.
- **No lint script** is configured yet.

## Contributing

1. Branch from an up-to-date `main`: `git checkout -b feat/<scope>`.
2. Keep scoring changes in `lib/scoring.ts` and update `lib/scoring.test.ts` alongside them. Points must match a hand calculation to two decimal places.
3. Run `npm test` and `npm run build` before opening a pull request against `main`.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 Luthando Khumalo.

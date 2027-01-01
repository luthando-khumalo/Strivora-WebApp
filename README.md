<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/wordmark.png">
  <img src="public/brand/wordmark-dark.png" alt="Strivora" width="320">
</picture>

**Strivora does the calculating. People make the decisions.**

The web app for Strivora, a South African bid evaluation service. Procurement consultants record a tender and its bids, see an instant preliminary ranking, and submit the evaluation for formal scoring, reviewer sign-off and an emailed report.

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-6%20passing-brightgreen)
![Status](https://img.shields.io/badge/status-pilot-C9A227)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

[Features](#features) · [Quick start](#quick-start) · [How it works](#how-an-evaluation-flows) · [Scoring](#scoring-rules) · [API](#api-reference) · [Configuration](#configuration) · [Limitations](#known-limitations)

<img src="docs/screenshots/evaluation.png" alt="The bid evaluation screen with a completed bid register and preliminary ranking" width="860">

</div>

---

> **Status: pilot.** Access is controlled by one shared access code, and reviews and the evaluation register are stored in the browser. Read [Known limitations](#known-limitations) before onboarding real clients.

## Overview

Evaluating a tender means working out price and preference points for every responsive bid, ranking them, spotting anything that needs a reviewer's judgement, and documenting the result. Strivora's web app takes the consultant through that in one screen:

1. Record the tender and the bids received at closing.
2. Review the preliminary scoring, which updates as you type.
3. Submit. The app starts a job in an [UiPath](https://www.uipath.com/) automation, which scores formally, waits for reviewer sign-off and emails the evaluation report.

The in-browser score is a convenience. **The official result is always the one calculated and approved in UiPath.**

## Features

| | |
|---|---|
| **Bid register and preliminary scoring** | Price and specific-goals points under the **80/20** or **90/10** preference point system, ranked instantly in the browser. |
| **Matters for attention** | Equal total points, abnormally low prices and negative price points are flagged for the reviewer, never resolved automatically. |
| **Non-responsive bids** | Listed separately, each with a mandatory reason. |
| **UiPath-backed evaluation** | Starts a job in UiPath Orchestrator and tracks it through *Submitted → Scoring in progress → Awaiting sign-off → Completed*. |
| **Evaluation register** | A per-browser list of evaluations started on this device. |
| **Contractor performance reviews** | A structured seven-criteria review (quality, time, cost, health and safety, site management, contract administration, specific goals) with an overall rating, a reappointment recommendation and completion variance. |
| **Public About page** | Describes the service at `/about`. |

## Screenshots

| Sign-in | On a phone |
|---|---|
| <img src="docs/screenshots/login.png" alt="Sign-in screen" width="520"> | <img src="docs/screenshots/evaluation-mobile.png" alt="Bid evaluation form on a phone" width="170"> |

## Quick start

**Prerequisites**

- Node.js **22.6 or later** (the test script uses `--experimental-strip-types`) and npm
- For real evaluations: a UiPath Automation Cloud tenant with the scoring process deployed (see [UiPath setup](#uipath-setup))

```bash
git clone https://github.com/luthando-khumalo/Strivora-WebApp.git
cd Strivora-WebApp
npm ci
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
```

Fill in `.env.local` (see [Configuration](#configuration)), then:

```bash
npm run dev
```

Open <http://localhost:3000> and sign in with the value you set for `STRIVORA_ACCESS_CODE`.

You can try the whole preview without UiPath: on the **New evaluation** screen, choose **Load example tender**. Only **Submit for evaluation** needs UiPath to be configured.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server on port 3000. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build. |
| `npm test` | Run the scoring unit tests (`lib/scoring.test.ts`). |

## How an evaluation flows

```mermaid
sequenceDiagram
    participant C as Consultant (browser)
    participant W as Strivora web app
    participant U as UiPath Orchestrator
    C->>C: Enter tender, bids and report email
    C->>C: Preview score (lib/scoring.ts)
    C->>W: POST /api/evaluations
    W->>W: Validate (lib/validate.ts)
    W->>U: Start job (OAuth client credentials)
    U-->>W: Job ID
    W-->>C: { jobId }
    loop every 5 seconds until finished
        C->>W: GET /api/evaluations/:id
        W->>U: Read job state
        W-->>C: Stage (Submitted / Scoring / Awaiting sign-off / Completed)
    end
    U-->>C: Report emailed after reviewer sign-off
```

1. The consultant enters the tender reference, point system, report email and bids in `EvaluationForm`.
2. `lib/scoring.ts` computes a **preview** in the browser. It mirrors the "Score bids" step in the UiPath flow.
3. On submit, the browser calls `POST /api/evaluations`. The payload is checked by `lib/validate.ts`, then `lib/uipath.ts` starts a job and returns its ID.
4. `EvaluationStatus` polls `GET /api/evaluations/:id` every 5 seconds. `lib/status.ts` translates the Orchestrator job state into consultant-friendly stages.
5. After reviewer sign-off in UiPath, the evaluation report is emailed to the consultant.

### Evaluation stages

| Orchestrator job state | Shown to the consultant | Finished? |
|---|---|---|
| `Pending` | Submitted | No |
| `Running`, `Resumed` | Scoring in progress | No |
| `Suspended` | Awaiting sign-off | No |
| `Successful` | Completed | Yes |
| `Faulted` | Not completed | Yes |
| `Stopped`, `Stopping`, `Terminating` | Withdrawn | Yes |

## Scoring rules

These are the rules for the **preview**, implemented in `lib/scoring.ts`.

- **Price points:** `priceMax × (1 − (price − lowestAcceptablePrice) / lowestAcceptablePrice)`, where `priceMax` is 80 (80/20) or 90 (90/10). Prices are VAT-inclusive.
- **Specific-goals points** are capped at 20 (80/20) or 10 (90/10).
- **Non-responsive bids** are excluded from ranking and listed with their reason.
- **Flags for the reviewer:** a bid priced below 70% of the median is flagged as possibly abnormally low; equal totals are flagged as ties; a price more than double the lowest acceptable tender produces negative price points and is flagged.

### Worked example (80/20)

This is the built-in example tender, which matches the hand calculation:

| Bidder | Price | Price pts | Goals pts | Total | Rank |
|---|---:|---:|---:|---:|---:|
| Ubuntu Builders (Pty) Ltd | R 1 000 000,00 | 80,00 | 18,00 | **98,00** | 1 |
| KZN Civils CC | R 1 100 000,00 | 72,00 | 10,00 | **82,00** | 2 |
| Cape Roads (Pty) Ltd | R 1 250 000,00 | 60,00 | 20,00 | **80,00** | 3 |
| Highveld Projects (Pty) Ltd | R 2 100 000,00 | −8,00 | 5,00 | **−3,00** | 4 |
| Rapid Construct (Pty) Ltd | | | | | Excluded: no valid tax compliance status on CSD |

The lowest acceptable tender is R 1 000 000,00 (the non-responsive R 900 000,00 bid is not considered). Highveld's negative price points raise a flag for the reviewer.

### Validation limits

At most **50 bids** per evaluation, a tender reference of up to **60** characters, bidder names up to **120** characters, a required reason (up to 200 characters) for every non-responsive bid, and specific-goals points between 0 and 20 (80/20) or 0 and 10 (90/10).

## API reference

All routes except `/login`, `/about`, `/api/login` and static brand assets require the access cookie.

| Method | Route | Purpose | Responses |
|---|---|---|---|
| `POST` | `/api/login` | Sign in with form field `code`. Sets the session cookie. | `303` to `/` on success, or to `/login?error=1` |
| `DELETE` | `/api/login` | Sign out (clears the cookie). | `200 {"ok":true}` |
| `POST` | `/api/evaluations` | Validate an evaluation and start the UiPath job. | `200 {"jobId": <number>}`, `400 {"error"}`, `401`, `5xx {"error"}` |
| `GET` | `/api/evaluations/:id` | Read the job's state, for the status page. | `200 {"id","state","startTime","endTime"}`, `404` if the ID is not a positive integer, `401`, `5xx {"error"}` |

<details>
<summary><strong>Example request body for <code>POST /api/evaluations</code></strong></summary>

```json
{
  "tenderRef": "TEST-001",
  "pointSystem": "80/20",
  "consultEmail": "consultant@example.co.za",
  "bids": [
    { "bidder": "Ubuntu Builders (Pty) Ltd", "price": 1000000, "goalsPoints": 18, "responsive": true },
    { "bidder": "Rapid Construct (Pty) Ltd", "price": 900000, "goalsPoints": 20, "responsive": false,
      "reason": "No valid tax compliance status on CSD" }
  ]
}
```

</details>

Unauthenticated page requests are redirected to `/login`; unauthenticated API calls get `401 {"error":"Please sign in."}`.

## Configuration

All settings are environment variables. `.env.example` is the source of truth. Never commit `.env` or `.env.local`.

| Variable | Purpose |
|---|---|
| `STRIVORA_ACCESS_CODE` | **Required.** The shared sign-in code. Use a long random value. If it is unset, the app refuses all requests except the public pages (fail closed). |
| `STRIVORA_SHOW_ERRORS` | Show technical error details on screen during setup. Set to `false` or remove before clients use the app. |
| `UIPATH_ORG` | Your organisation's URL name (the part after `cloud.uipath.com/`). |
| `UIPATH_TENANT` | Tenant name. Defaults to `DefaultTenant`. |
| `UIPATH_BASE_URL` | Defaults to `https://cloud.uipath.com`. |
| `UIPATH_CLIENT_ID`, `UIPATH_CLIENT_SECRET` | Credentials of a confidential External Application (Admin > External Applications). |
| `UIPATH_SCOPES` | Application scopes. Defaults to `OR.Jobs OR.Execution.Read OR.Folders.Read`. |
| `UIPATH_FOLDER` | Orchestrator folder where the process is deployed. Defaults to `Shared`. |
| `UIPATH_PROCESS_NAME` | Exact process name in Orchestrator > Processes (`.env.example` uses `BidScoreReader`). |
| `UIPATH_RUNTIME_TYPE` | Optional. Only set it if StartJobs complains about the runtime (for example Serverless). |

### UiPath setup

1. Create a confidential **External Application** with the application scopes above and copy its client ID and secret into `.env.local`.
2. Deploy the scoring process to the folder named in `UIPATH_FOLDER`.
3. Make sure the process's input arguments match what `app/api/evaluations/route.ts` sends: `tenderRef`, `pointSystem`, `bidsJson` (a JSON string of the bids) and `consultEmail`.

The UiPath client secret is only ever read by `lib/uipath.ts`, which is marked `server-only`, so it cannot be bundled into client code.

## Security

- **Fail-closed gate:** `middleware.ts` returns `503` for everything that is not public if `STRIVORA_ACCESS_CODE` is not set. Unauthenticated API calls get `401`; page requests are redirected to `/login`. Only `/login`, `/about`, `/api/login` and static brand assets are public.
- **Session cookie:** stores a SHA-256 hash of the access code (never the code itself). It is `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS, and valid for 12 hours.
- **Server-only secrets:** UiPath credentials are read in a `server-only` module and never reach the browser.
- **Error handling:** technical UiPath detail stays in the server logs. Clients see the messages from `lib/errors.ts` unless `STRIVORA_SHOW_ERRORS=true`.
- **Before going live:** turn off `STRIVORA_SHOW_ERRORS`, serve over HTTPS, and use a long random access code.

## Project structure

```text
app/
├── (public)/        Public layout and /about
├── (app)/           Authenticated workspace: new evaluation, register, performance reviews
├── api/
│   ├── login/       Sign in (POST) and sign out (DELETE)
│   └── evaluations/ Start an evaluation (POST) and read job status ([id], GET)
└── login/           Sign-in page
components/          Forms, registers, status views, sidebar, icons
lib/
├── access.ts        Access-code cookie token (SHA-256 hash)
├── scoring.ts       Preview scoring engine (+ scoring.test.ts)
├── status.ts        Job state to consultant-facing stage
├── uipath.ts        Server-only Orchestrator client
├── validate.ts      Request validation
├── errors.ts        Public-safe error messages
├── register.ts      Browser-stored evaluation register
├── reviews.ts       Contractor review model, scoring and storage
└── format.ts        Display formatting
middleware.ts        Auth gate for every route except the public ones
public/brand/        Logos and wordmarks
docs/screenshots/    Images used in this README
```

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Language | TypeScript 5 (strict) |
| Automation | UiPath Orchestrator (OAuth client credentials) |
| Tests | Node's built-in test runner |

The app has no database and no UI library: state lives in the browser for the pilot, and evaluation results live in UiPath.

## Testing

`npm test` runs six unit tests for the scoring engine and the performance-review rating:

- 80/20 points match the hand calculation
- 90/10 caps specific-goals points at 10
- ties are flagged
- an evaluation with no responsive bids returns no ranking
- amounts typed the South African or the international way are read correctly
- overall review rating and band

Points must match a hand calculation to two decimal places. Run `npm test` and `npm run build` before opening a pull request.

## Known limitations

- **Single shared access code.** There are no per-user accounts, so there is no audit trail of who did what. `lib/access.ts` notes that this should be replaced (for example with Clerk or Supabase Auth) before onboarding several clients.
- **Browser-only storage.** The evaluation register and contractor reviews live in `localStorage`. They are not shared across devices or users and are lost if the browser's data is cleared.
- **Preview is not the official result.** The in-browser score is a convenience. The result that counts is the one calculated and signed off in UiPath.
- **Test coverage is limited to scoring.** The API routes, validation, middleware and UiPath client have no automated tests yet.
- **No lint script** is configured yet.

## Contributing

1. Branch from an up-to-date `main`: `git checkout -b feat/<scope>`.
2. Keep scoring changes in `lib/scoring.ts` and update `lib/scoring.test.ts` alongside them.
3. Run `npm test` and `npm run build`, then open a pull request against `main`.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 Luthando Khumalo.

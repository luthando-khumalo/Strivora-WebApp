# Strivora web app (pilot)

A website for procurement consultants. They enter a tender and its bids, see a preview ranking, and click
**Run evaluation**. The site starts your UiPath process (`BidScoreReader`) through the Orchestrator API, then shows
its progress: scored → waiting for reviewer approval → result emailed.

```
Consultant's browser ──▶ Strivora web app (Vercel) ──▶ UiPath Orchestrator API ──▶ your Maestro flow
                         holds the secret key           StartJobs / Jobs(id)          score → approve → email
```

The client secret stays on the server. The browser never sees it.

---

## 1. Create an "External Application" in UiPath (10 min)

This gives the web app its own login to UiPath.

1. In Automation Cloud, go to **Admin → External Applications → Add Application**.
2. Name: `Strivora Web`. Type: **Confidential application**.
3. Under **Resources**, click **Add scopes** and choose **Orchestrator API Access**. On the **Application scope(s)** tab, tick:
   - `OR.Jobs`
   - `OR.Execution.Read`
   - `OR.Folders.Read`
4. Click **Save** and then **Add**. Copy the **App ID** and **App Secret** straight away (the secret is shown only once).

## 2. Give the app access to the Shared folder

1. Go to **Orchestrator → Shared folder**, then open the folder's access settings (**Manage access** or **Assign accounts/groups**).
2. Search for `Strivora Web`, add it, and give it a role that can **start jobs and view processes** (e.g. *Automation User* or *Executor*).

If you skip this step, the app shows: *Folder "Shared" not found, or the external app has no access to it.*

## 3. Collect your settings

| Setting | Where to find it |
|---|---|
| `UIPATH_ORG` | Your browser's address bar when signed in: `cloud.uipath.com/`**`this-part`**`/DefaultTenant/...` |
| `UIPATH_TENANT` | Usually `DefaultTenant` |
| `UIPATH_CLIENT_ID` / `UIPATH_CLIENT_SECRET` | From step 1 |
| `UIPATH_FOLDER` | `Shared` |
| `UIPATH_PROCESS_NAME` | **Orchestrator → Shared → Processes**: copy the process name exactly |
| `STRIVORA_ACCESS_CODE` | Make up a long random code. This is the password consultants type to sign in. |

The flow's Manual trigger inputs must be named exactly `tenderRef`, `pointSystem`, `bidsJson` and `consultEmail`.

## 4. Run it on your PC first

Install **Node.js 20 or newer** (nodejs.org), then in this folder:

```bash
npm install
cp .env.example .env.local     # on Windows: copy .env.example .env.local
# open .env.local and fill in the values from step 3
npm run dev
```

Open http://localhost:3000, sign in with your access code, click **Load sample bids**, enter your email and click
**Run evaluation**. Then approve the task in **Action Center**. The status page updates every 5 seconds.

## 5. Put it online (Vercel, free tier)

1. Create a **private** GitHub repository and upload this folder (the `.gitignore` keeps `.env.local` out of it).
2. At vercel.com, choose **Add New → Project** and import the repository.
3. Under **Environment Variables**, add every setting from `.env.example` with your real values.
4. Click **Deploy**. You get a `https://….vercel.app` link to share with consultants.

## Troubleshooting

| Message | Fix |
|---|---|
| *UiPath sign-in failed (400/401)* | Wrong App ID/secret, or the scopes in step 1 are missing |
| *Folder "Shared" not found…* | Do step 2, or check `UIPATH_FOLDER` |
| *Process "…" not found…* | `UIPATH_PROCESS_NAME` must match Orchestrator exactly, including capitals |
| *Orchestrator returned 400 … runtime / robot* | Set `UIPATH_RUNTIME_TYPE` (try `Serverless`) and redeploy |
| *Could not reach UiPath* | Check `UIPATH_ORG` and `UIPATH_BASE_URL` |

Consultants only ever see plain messages such as *"The evaluation could not be submitted."* To see the technical
reason while you set things up, set `STRIVORA_SHOW_ERRORS=true`, and switch it off before clients use the site.
The full details are always in the server log (Vercel → your project → Logs).
| Job shows **Failed** | Open the job in Orchestrator → Jobs to see which node failed |

## Design and wording

- **Brand:** black, gold and ivory, taken from the Strivora logo (`public/brand/`). Gold is used for accents and the main action only.
- **Language:** procurement terms throughout (tender particulars, bid register, responsive / non-responsive,
  lowest acceptable tender, preference points, specific goals, reviewer sign-off, evaluation report).
  The consultant-facing screens never mention AI, automation or UiPath.
- **Amounts** use South African formatting (R 1 000 000,00) and accept either `1 000 000,00` or `1,000,000.00`.
- **Evaluation register** lists evaluations submitted from that browser (stored on the device only).

## New pages

- **About Strivora** (`/about`): public page (no sign-in) with the same message as the company profile. Share the link with prospects.
  It is linked from the sign-in page and the sidebar. Update the founders and contact details in `app/(public)/about/page.tsx`.
- **Performance reviews** (`/reviews`): after the contract is awarded, the consultant records how the appointed contractor performed:
  seven criteria rated 1 to 5 (reasons required for ratings of 1 or 2), planned vs actual completion, strengths, improvements and
  "would you appoint again". It issues a branded one-page record ("Print / save as PDF") to share with the contractor.
  Reviews are stored in the browser for now. Moving them to a database is the next step if you want them shared across users.

## Tests

```bash
npm test     # preview scoring vs hand calculations (80/20, 90/10, ties, no bids) and rand amount parsing
```

## Known limits of this pilot

- **One shared access code** for everyone. Before you onboard several clients, switch to per-user accounts
  (e.g. Clerk or Supabase Auth) so each consultant only sees their own evaluations.
- **Bids are typed in.** The PDF reader (Claude) comes next. This form will then get a file upload.
- **Approval still happens in UiPath Action Center**, so only you and Mvelo can approve on the free plan.
- **POPIA:** bid data passes through Vercel and UiPath (EU). Cover this in the client agreement before using real bids.
- The preview ranking on the page is for convenience. The official scores are the ones calculated and approved in UiPath.

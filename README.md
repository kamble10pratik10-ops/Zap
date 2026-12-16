# BriefReady

**Don't let AI guess what the client meant. Let AI identify what needs to be clarified.**

BriefReady helps freelancers and small development teams turn vague, incomplete, or mixed-language client requests into structured, source-grounded project briefs. It separates confirmed facts from unclear wording and missing decisions, ties every claim to verbatim source text, and carries those decisions through estimation, client clarification, scope protection, and approval.

---

## Core Workflow

1. **Paste or Import Source Material**: Paste a raw WhatsApp/email request or import `.eml`, `.txt`, `.md`, `.csv`, `.html`, `.log`, `.pdf`, or audio voice notes.
2. **Audit Scope & Quote Blockers**: Review **Confirmed**, **Unclear**, and **Missing** items with exact source quotes, flagged vague terms, and unresolved items grouped into *"Need an answer before estimating"* vs *"Can decide later"*.
3. **Edit Brief, Checklist & Questions**: Refine the 8-section Project Brief, Deliverables Checklist (with *"To be confirmed"* kept separate), Prioritised Client Questions, and editable **Client Message Composer**.
4. **Estimate & Proposal**: Build a draft estimate from source-verified confirmed deliverables using freelancer-entered hours, hourly rates, currency, contingency, and payment terms—keeping open quote blockers visible and excluded.
5. **Close the Clarification Loop & Catch Scope Drift**: Paste client answers to mark open items as *Resolved*, *Partly answered*, or *Still open* and refresh the brief, or compare new client messages to catch *Added*, *Changed*, or *Removed* scope.
6. **Version History & Client Approval**: Save encrypted versions in local browser history (opt-in) and generate a stateless `/review` link where clients can confirm the scope or request corrections without signing in.

---

## Implemented Features

- **Confirmed / Unclear / Missing Analysis**: Separates explicit facts (verified verbatim against the input text) from ambiguous statements and missing decisions.
- **Vague-Term Detection**: Highlights subjective scope words (e.g., *modern*, *simple*, *professional*, *ASAP*) with original context and clarification guidance.
- **What Blocks a Quote**: Groups unresolved items into *"Need an answer before estimating"* vs *"Can decide later"* with concise explanations.
- **Mixed-Language Support**: Understands English, Hindi, Marathi, or mixed-language (Hinglish) requests, preserves original wording verbatim as evidence, and generates client questions & messages in your chosen language (`English`, `Hindi`, `Marathi`, or `Match client language`).
- **Editable 8-Section Project Brief**: Covers Overview, Objective, Confirmed Requirements, Deliverables, Constraints & Dates, Roles & Responsibilities, Pending Decisions, and Definition of Done, with `Edited` tracking, `Reset`, and one-click copy.
- **Deliverables Checklist**: Interactive confirmed checklist (check, edit, add, remove, copy) kept separate from *"To be confirmed"* items.
- **Prioritised Client Questions & Message Composer**: High / Medium / Low priority questions paired with an editable friendly client message composer.
- **Client Reply Loop (`POST /api/followup`)**: Marks open items as *Resolved*, *Partly answered*, or *Still open* (with verified reply quotes), updates the brief and checklist, and supports **Undo reply update**.
- **Scope Drift Checker (`POST /api/scope-check`)**: Compares follow-up client messages against your latest confirmed brief & deliverables to highlight *Added*, *Changed*, and *Removed* scope and draft a polite scope confirmation message.
- **Client Source Import (`POST /api/extract-source`)**: Parses email/text files locally as attributed `===== SOURCE: ... =====` blocks and extracts PDF text (`[Page N]`) and voice-note transcripts via Gemini (up to 4 MB, processed in memory without disk storage).
- **Estimate & Proposal Builder**: Calculates subtotal, contingency, and total from source-verified confirmed deliverables and user-entered hours/rates (`INR`, `USD`, `EUR`, `GBP`), with Copy and `.txt` export.
- **Opt-In Encrypted Project History**: Passphrase-protected local `localStorage` vault using Web Crypto (`PBKDF2` with `SHA-256` at 250,000 iterations + `AES-GCM` 256-bit), correction notes, before/after version diffs, local approval records, lock, and delete.
- **Shareable Client Approval Page (`/review`)**: Stateless URL-hash (`#d=...`) summary validated with Zod where clients can choose **Confirm & Approve** or **Point Out Corrections** and copy their response back.

---

## Tech Stack & Architecture

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Icons**: Tailwind CSS v4 + Lucide React
- **AI & Validation**: Google Gemini (`@google/genai`, defaulting to `gemini-2.5-flash` with `gemini-2.5-flash-lite` fallback on transient `503` overload) + Zod (`zod`)
- **API Endpoints**:
  - `POST /api/analyze` — Initial requirement extraction, quote-blocker classification, brief, checklist, and questions
  - `POST /api/followup` — Client reply resolution and brief/checklist refresh
  - `POST /api/scope-check` — Added/changed/removed scope comparison against confirmed brief
  - `POST /api/extract-source` — In-memory PDF text extraction and audio transcription (max 4 MB)
  - `GET /api/health` — Lightweight application health check (`{ ok: true, service: "briefready" }`)

### Project Structure

```text
app/
  api/
    analyze/route.ts         # POST /api/analyze — requirement analysis endpoint
    extract-source/route.ts  # POST /api/extract-source — PDF & audio extraction endpoint
    followup/route.ts        # POST /api/followup — client reply resolution endpoint
    health/route.ts          # GET /api/health — Application health check endpoint
    scope-check/route.ts     # POST /api/scope-check — scope drift comparison endpoint
  review/page.tsx            # Shareable stateless client approval page (/review)
  globals.css                # Dark charcoal theme & reduced-motion rules
  layout.tsx                 # Root layout & metadata
  page.tsx                   # Main BriefReady workspace
components/
  AnalysisResults.tsx        # Confirmed / Unclear / Missing / Quote blockers / Vague terms
  ClientApprovalView.tsx     # Client scope confirmation & corrections builder
  ClientQuestions.tsx        # Editable prioritised questions & Client Message Composer
  ClientReplyLoop.tsx        # Paste client reply & update brief workflow
  CopyButton.tsx             # Clipboard copy with fallback & accessible status
  DeliverablesChecklist.tsx  # Editable confirmed deliverables & "To be confirmed" list
  Header.tsx                 # Sticky navigation bar
  Hero.tsx                   # Hero headline & vague-request example preview
  LoadingState.tsx           # Analysis loading indicator
  ProjectBrief.tsx           # Editable 8-section Project Brief
  ProjectHistory.tsx         # Opt-in PBKDF2 + AES-GCM encrypted browser version history
  ProposalBuilder.tsx        # Editable estimate & proposal from verified deliverables
  RequestInput.tsx           # Request textarea, presets, source import, & language selector
  RequirementCard.tsx        # Status cards with verbatim quotation verification
  ScopeDriftChecker.tsx      # Added / Changed / Removed scope drift detector
  ShareApprovalBar.tsx       # Shareable /review link generator
  SourceImporter.tsx         # .eml/.txt/.md/.csv/.html/.log/.pdf/audio file importer
lib/
  ai.ts                      # Server-only Gemini client with retry, fallback, & Zod checks
  draft.ts                   # Zod-validated same-tab sessionStorage recovery & draft clearing
  prompt.ts                  # System prompts for analysis, follow-up, & scope checks
  schemas.ts                 # Zod schemas for requests, AI responses, & share payloads
  share.ts                   # UTF-8 safe base64url encoder/decoder for /review links
  utils.ts                   # Verbatim substring verification, deduplication, & formatters
types/
  analysis.ts                # Shared TypeScript interfaces
.env.example                 # Environment variable template
.nvmrc                       # Pins Node 20 for hosting environments
next.config.ts               # Next.js 16 Turbopack configuration
package.json                 # Dependencies, scripts, and Node >=20 engine constraint
```

---

## Implementation Notes & Known Limits

- **Estimates are user-entered assumptions**: Proposal calculations are purely arithmetic (`hours × hourlyRate + contingency`) based on user inputs and source-verified deliverables. BriefReady never invents market pricing or presents a draft as a binding quote.
- **Same-tab draft recovery**: Your request text, latest analysis, and edits to the brief, deliverables checklist, and client questions are stored unencrypted in this browser tab's `sessionStorage` (`briefready-session-draft-v1`) until cleared or the tab closes. Uploaded file binaries are never stored, and corrupted/outdated storage resets cleanly without auto-repeating API calls.
- **Local encrypted history**: Browser history is opt-in and stored only in `localStorage` using `PBKDF2-SHA-256` and `AES-GCM`. Lost passphrases cannot be recovered, and history does not sync across devices.
- **Source extraction review**: PDF/audio extractions via `/api/extract-source` are capped at 4 MB and never written to disk; exact quote checks operate on the extracted/combined text, so users should verify extracted wording against the original media.
- **Approval records & `/review` links**: Approval links encode only the shared brief snapshot in the URL (`#d=...`), and recorded approvals store an entered name and timestamp locally without independent client identity authentication.
- **AI availability**: AI-backed routes require a valid server-side `GEMINI_API_KEY` and active Gemini API quota.

---

## Roadmap

1. **Shared team workspaces**: Role-based project access and synced version history across team members.
2. **Approval audit trail**: Server-backed signed approval events and client notification workflows.
3. **Broader source connectors**: DOCX import, project-management tools, email integrations, and multilingual transcription review.

---

## Local Development (Step-by-Step)

Anyone can clone and run BriefReady locally without external databases or user accounts.

### Prerequisites

- **Node.js 20 or newer** (`node -v` — see [.nvmrc](.nvmrc) and `engines` in [package.json](package.json))
- **npm** (`npm -v`) and **Git** (`git --version`)
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) (required for AI analysis, client-reply follow-up, scope checking, and PDF/audio extraction)

### 1. Clone the repository

```bash
git clone https://github.com/kamble10pratik10-ops/Zap.git
cd Zap
```

### 2. Install dependencies

```bash
npm ci
```

*(If you prefer, `npm install` also works.)*

### 3. Configure environment variables

Create `.env.local` in the project root from [.env.example](.env.example):

- **macOS / Linux:**
  ```bash
  cp .env.example .env.local
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env.local
  ```

Open `.env.local` and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Notes:
- `.env.local` is ignored by Git and stays strictly on the server (never exposed to the browser).
- `GEMINI_MODEL` is optional and defaults to `gemini-2.5-flash` (with automatic `gemini-2.5-flash-lite` fallback on temporary overload).
- If `GOOGLE_API_KEY` is already set in your OS environment, the server also supports it as a fallback.

### 4. Start the application

**Option A — Development mode (hot reload):**

```bash
npm run dev
```

**Option B — Production mode (mirrors Vercel):**

```bash
npm run build
npm run start
```

### 5. Open and verify locally

1. Open [http://localhost:3000](http://localhost:3000) in your browser.
2. Verify the health endpoint at [http://localhost:3000/api/health](http://localhost:3000/api/health) returns:
   ```json
   { "ok": true, "service": "briefready" }
   ```
3. Run a quick end-to-end check:
   - Click one of the sample buttons (for example, **Vague Business Website**) or paste your own client request (or attach a `.txt` / `.eml` / `.pdf` / audio file).
   - Click **Analyse Request**.
   - Review the Confirmed / Unclear / Missing cards, **What Blocks a Quote**, **Generated Project Brief**, **Deliverables Checklist**, **Client Questions & Message Composer**, **Estimate & Proposal**, and **Private Project History**.

### Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Troubleshooting

- **`503` "AI service is not configured"**: Confirm `.env.local` is in the project root with a valid `GEMINI_API_KEY`, then restart the Next.js server (`Ctrl+C` and re-run `npm run dev` or `npm run start`).
- **`503` high demand or `429` rate limit**: Wait a few seconds and click **Retry**, or check your Gemini API quota in Google AI Studio.
- **Port `3000` already in use**: Stop the other process using port `3000` or start on a custom port:
  ```bash
  npm run dev -- -p 3001
  ```
- **Node version errors**: Check `node -v` and switch to Node 20+ (e.g. `nvm use 20`).

---

## Deployment (Vercel)

1. Push this repository to GitHub (never commit `.env.local`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add Environment Variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (`gemini-2.5-flash`, optional)
4. Deploy.

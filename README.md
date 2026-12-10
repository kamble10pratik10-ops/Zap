# BriefReady

**Don't let AI guess what the client meant. Let AI identify what needs to be clarified.**

BriefReady turns vague, incomplete, or mixed-language client requests into structured project briefs, quote-readiness blockers, editable deliverables checklists, prioritised client questions, a client message composer, and shareable client approval summaries.

## Features

- **Confirmed / Unclear / Missing Analysis**: Separates explicit facts (backed by exact verbatim quotes) from ambiguous wording, vague terms, and missing project decisions.
- **What Blocks a Quote**: Groups unresolved items into *"Need an answer before estimating"* vs *"Can decide later"* with short explanations of why each matters.
- **Mixed-Language Support**: Analyses English, Hindi, Marathi, or mixed-language (e.g. Hinglish) requests, preserves original wording verbatim as evidence, and drafts client questions & messages in your chosen language.
- **Editable 8-Section Project Brief & Deliverables Checklist**: Edit inline, tick/add/delete deliverables, keep unresolved items strictly separate under *"To be confirmed"*, and copy with one click.
- **Prioritised Questions & Client Message Composer**: High/Medium/Low questions paired with an editable friendly WhatsApp/email message composer synced to your questions.
- **Close the Loop with Client Replies**: Paste client answers to mark open items as *Resolved*, *Partly answered*, or *Still open* (with verbatim reply quotes) and automatically update the brief, with undo support.
- **Catch Scope Changes**: Compare any follow-up client message against your confirmed brief to highlight *Added*, *Changed*, or *Removed* requirements and draft a polite scope confirmation message.
- **Client-Ready Approval Page (`/review`)**: Stateless URL-encoded shareable summary where clients can confirm the scope or point out corrections—no login or database required.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Icons**: Tailwind CSS v4 + Lucide React
- **AI & Validation**: Google Gemini API (`@google/genai`) + Zod (`zod`)

## Project Structure

```text
app/
  api/
    analyze/route.ts       # POST /api/analyze — initial requirement analysis
    followup/route.ts      # POST /api/followup — client reply resolution & brief update
    scope-check/route.ts   # POST /api/scope-check — scope drift comparison
    health/route.ts        # GET /api/health — Render health check
  review/page.tsx          # Shareable client approval page (/review)
  globals.css              # Dark theme styles & reduced-motion rules
  layout.tsx               # Root layout & metadata
  page.tsx                 # Main BriefReady workspace
components/
  AnalysisResults.tsx      # Confirmed / Unclear / Missing / Quote blockers / Vague terms
  ClientApprovalView.tsx   # Client scope approval & corrections builder
  ClientQuestions.tsx      # Editable prioritised questions & Client Message Composer
  ClientReplyLoop.tsx      # Paste client reply & update brief workflow
  CopyButton.tsx           # Clipboard copy with fallback & accessible status
  DeliverablesChecklist.tsx# Editable confirmed deliverables & "To be confirmed" list
  Header.tsx               # Sticky navigation bar
  Hero.tsx                 # Hero headline & vague-request preview
  LoadingState.tsx         # Analysis loading indicator
  ProjectBrief.tsx         # Editable 8-section Project Brief
  RequestInput.tsx         # Request textarea, presets, & language selector
  RequirementCard.tsx      # Status cards with verbatim quotation verification
  ScopeDriftChecker.tsx    # Added / Changed / Removed scope comparison
  ShareApprovalBar.tsx     # Shareable /review link generator
lib/
  ai.ts                    # Server-only Gemini client with retry & Zod validation
  prompt.ts                # System prompts for analysis, follow-up, & scope checks
  schemas.ts               # Zod schemas for requests, AI outputs, & share payloads
  share.ts                 # UTF-8 safe base64url encoder/decoder for /review links
  utils.ts                 # Verbatim quote verification, deduplication, & formatters
types/
  analysis.ts              # Shared TypeScript interfaces
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` (based on `.env.example`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Start the development server (or `npm run build && npm run start`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Deployment

### Vercel
1. Push this repository to GitHub (never commit `.env.local`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add Environment Variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (`gemini-2.5-flash`, optional)
4. Deploy.

### Render
1. Push this repository to GitHub.
2. Create a **New Web Service** (or **Blueprint** using [render.yaml](render.yaml)) in [Render](https://render.com).
3. Settings:
   - **Runtime:** Node (Node 20 via `.nvmrc` / `package.json` engines)
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm run start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (`gemini-2.5-flash`, optional)
5. Deploy.

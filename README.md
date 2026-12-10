# BriefReady

**Don't let AI guess what the client meant. Let AI identify what needs to be clarified.**

BriefReady turns vague, incomplete, or mixed-language client requests into structured briefs, quote-readiness blockers, editable deliverables checklists, prioritised client questions, and shareable client approval summaries.

## Features

- **Confirmed / Unclear / Missing Analysis**: Separates explicit facts (backed by exact verbatim quotes) from ambiguous wording and missing project decisions.
- **What Blocks a Quote**: Groups unresolved items into *"Need an answer before estimating"* vs *"Can decide later"* with clear explanations.
- **Mixed-Language Support**: Understands English, Hindi, Marathi, or mixed-language (e.g. Hinglish) requests, preserves original wording verbatim as evidence, and drafts client questions & messages in your chosen language.
- **Editable 8-Section Project Brief & Deliverables Checklist**: Edit inline, tick/add/delete deliverables, keep unresolved items strictly separate under *"To be confirmed"*, and copy with one click.
- **Prioritised Questions & Friendly Client Message**: High/Medium/Low questions plus a ready-to-copy client message draft.
- **Close the Loop with Client Replies**: Paste client answers to mark open items as *Resolved*, *Partly answered*, or *Still open* and automatically refresh the brief.
- **Catch Scope Changes**: Compare any follow-up client message against your confirmed brief to highlight *Added*, *Changed*, or *Removed* scope before work drifts.
- **Client-Ready Approval Page (`/review`)**: Stateless shareable summary where clients can confirm scope or request corrections with zero login or database required.

## Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + Lucide React
- Google Gemini API (`@google/genai`) + Zod (`zod`)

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
3. Run dev or production server:
   ```bash
   npm run dev
   ```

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
   - **Runtime:** Node (Node 20 via `.nvmrc` / `engines`)
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm run start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (`gemini-2.5-flash`, optional)
5. Deploy.

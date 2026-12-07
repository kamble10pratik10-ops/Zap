# BriefReady

**Turn vague project requests into clear, actionable briefs.**

BriefReady helps freelancers and small development teams inspect raw client requests (from WhatsApp, email, or chat) before development starts. Instead of guessing what a client meant, it separates what is explicitly confirmed, what wording is ambiguous, and what critical decisions are missing.

## Core Principle

> **BriefReady must not guess what the client meant. It identifies what is known and what needs clarification.**

## Key Features

- **Requirement Classification**:
  - **Confirmed Requirements** (green): Explicitly stated items backed by exact source quotations verified verbatim against the original input.
  - **Unclear Requirements** (amber): Mentioned phrases that are ambiguous or subjective, with reasons and clarification prompts.
  - **Missing Information** (red): Critical project decisions absent from the request (labelled *"Not specified in the request · To be confirmed"*).
- **Vague-Term Detection**: Flags subjective scope terms (e.g. *modern*, *simple*, *ASAP*, *affordable*) with original context and clarification advice.
- **Editable 8-Section Project Brief**: Covers Overview, Objective, Confirmed Requirements, Deliverables, Constraints & Dates, Roles & Responsibilities, Pending Decisions, and Definition of Done — editable directly in the UI with one-click Copy Brief.
- **Interactive Deliverables Checklist**: Confirmed deliverables only (tick/untick, edit, add, remove, copy), kept strictly separate from unresolved *"To be confirmed"* decisions.
- **Prioritised Client Questions**: High, Medium, and Low priority questions tied directly to actual gaps, editable and copyable.
- **Stateless MVP**: No account, login, or database storage required.

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend API**: Next.js Route Handler (`POST /api/analyze`)
- **AI & Validation**: Google Gemini API (`@google/genai`) + Zod (`zod`)

## Project Structure

```text
app/
  api/analyze/route.ts   # POST /api/analyze backend endpoint
  globals.css            # Tailwind CSS entry & base light theme
  layout.tsx             # Root layout and metadata
  page.tsx               # Main application workspace
components/
  AnalysisResults.tsx    # Confirmed / Unclear / Missing / Vague terms UI
  ClientQuestions.tsx    # Editable prioritised client questions
  CopyButton.tsx         # Clipboard copy button with status feedback
  DeliverablesChecklist.tsx # Interactive deliverables & pending decisions
  Header.tsx             # Navigation bar
  Hero.tsx               # Hero section and example breakdown
  LoadingState.tsx       # Analysis loading state
  ProjectBrief.tsx       # Editable 8-section project brief
  RequestInput.tsx       # Input textarea, validation, and sample presets
  RequirementCard.tsx    # Status card with verified quotation display
lib/
  ai.ts                  # Server-side Gemini client & response validation
  prompt.ts              # System rules and prompt-injection safe wrapper
  schemas.ts             # Zod schemas for request and AI output
  utils.ts               # Exact substring verification & text formatters
types/
  analysis.ts            # TypeScript types for analysis workflow
```

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` based on `.env.example`:

   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

## Deployment (Vercel)

1. Push the repository to GitHub (never commit `.env.local` or API keys).
2. Import the repository in Vercel.
3. Configure environment variables in Vercel Project Settings:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)
4. Deploy and verify the production workflow.

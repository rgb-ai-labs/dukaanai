---
phase: 1
plan: 1
wave: 1
---

# Plan 1.1: Next.js Scaffold + Dependencies + Environment

## Objective
Bootstrap the Dukan AI Next.js 14 App Router project in the current directory with all required dependencies installed and environment variables configured. After this plan, the dev server must start with no errors and `NEXT_PUBLIC_SUPABASE_URL` must be readable from the app.

## Context
- `.gsd/SPEC.md` — Stack: Next.js 14 (App Router), Supabase, Claude API, Sarvam AI STT
- `.gsd/ROADMAP.md` — Phase 1 deliverables

## Tasks

<task type="auto">
  <name>Scaffold Next.js 14 App Router project</name>
  <files>
    package.json, next.config.ts, tsconfig.json, app/layout.tsx, app/page.tsx,
    tailwind.config.ts (if generated), postcss.config.js (if generated)
  </files>
  <action>
    Run in the workspace root (NOT a subdirectory):

    ```
    npx create-next-app@latest . --typescript --app --no-tailwind --no-src-dir --no-import-alias --eslint
    ```

    Flags rationale:
    - `--typescript` — TypeScript is required
    - `--app` — App Router (not Pages Router)
    - `--no-tailwind` — Using Vanilla CSS per SPEC
    - `--no-src-dir` — Keep root-level app/ directory
    - `--no-import-alias` — Avoid @ alias complexity for MVP
    - `.` — Install in current directory (not a subdirectory)

    Accept all defaults. After scaffold, verify `app/` directory exists and `next.config.ts` is present.
  </action>
  <verify>Test-Path "app/layout.tsx"; node -e "require('./package.json').dependencies['next'] && console.log('OK')"</verify>
  <done>
    - `app/layout.tsx` exists
    - `package.json` contains `"next"` as a dependency
    - No scaffold errors in terminal
  </done>
</task>

<task type="auto">
  <name>Install project dependencies</name>
  <files>package.json, package-lock.json</files>
  <action>
    Install all dependencies needed for the full MVP (install all now to avoid mid-phase interruptions):

    ```
    npm install @supabase/supabase-js @supabase/ssr
    npm install @anthropic-ai/sdk
    npm install uuid
    npm install --save-dev @types/uuid
    ```

    Dependency rationale:
    - `@supabase/supabase-js` + `@supabase/ssr` — Supabase client with SSR support for App Router
    - `@anthropic-ai/sdk` — Claude API for extraction (Phase 3)
    - `uuid` — Slug uniqueness fallback generation

    Do NOT install: Razorpay, JWT, auth libraries — these are V2 concerns per SPEC Non-Goals.
  </action>
  <verify>node -e "['@supabase/supabase-js','@anthropic-ai/sdk','uuid'].forEach(p => { require('./node_modules/' + p + '/package.json'); console.log(p + ' OK') })"</verify>
  <done>
    - All 3 packages resolve without error in the verify command
    - `package.json` shows all 4 packages in `dependencies`
  </done>
</task>

<task type="auto">
  <name>Configure environment variables</name>
  <files>.env.local, .env.example, .gitignore</files>
  <action>
    Create `.env.local` with all required environment variables (values are placeholders — real values added manually):

    ```
    # Supabase
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

    # Claude API (server-side only — never NEXT_PUBLIC_)
    ANTHROPIC_API_KEY=your_claude_api_key

    # Sarvam AI STT (server-side only)
    SARVAM_API_KEY=your_sarvam_api_key

    # App
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    ```

    Create `.env.example` as a copy with the same keys and placeholder values (safe to commit).

    Verify `.gitignore` already contains `.env.local` (Next.js scaffold adds this by default). If not, add it.

    CRITICAL: `ANTHROPIC_API_KEY` and `SARVAM_API_KEY` must NOT have `NEXT_PUBLIC_` prefix — they are server-side only and must never be exposed to the browser.
  </action>
  <verify>Select-String -Path ".gitignore" -Pattern "\.env\.local"; Test-Path ".env.example"</verify>
  <done>
    - `.env.local` created with all 7 variables
    - `.env.example` created with same keys, placeholder values
    - `.gitignore` contains `.env.local` entry
    - `ANTHROPIC_API_KEY` has no `NEXT_PUBLIC_` prefix
  </done>
</task>

## Success Criteria
- [ ] `npm run dev` starts without errors on `localhost:3000`
- [ ] `app/layout.tsx` exists with valid TypeScript
- [ ] All 4 packages visible in `package.json` dependencies
- [ ] `.env.local` created with all 7 variables
- [ ] `.env.example` committed (`.env.local` is gitignored)

---
phase: 2
plan: 1
wave: 1
---

# Plan 2.1: Sarvam AI Transcription API Route

## Objective
Build a server-side `/api/transcribe` route that accepts an audio blob from the browser, proxies it to Sarvam AI STT, and returns the transcript. This keeps `SARVAM_API_KEY` server-side only. After this plan, a `curl` POST with an audio file to `/api/transcribe` returns a Hindi/Hinglish transcript.

## Context
- `.gsd/SPEC.md` — Voice input in Hindi/Hinglish/English via Sarvam AI STT
- `.gsd/phases/2/RESEARCH.md` — Full API spec: endpoint, format, model, response shape
- `app/api/extract/route.ts` — Reference for route pattern in this project

## Tasks

<task type="auto">
  <name>Create /api/transcribe route</name>
  <files>app/api/transcribe/route.ts</files>
  <action>
    Create a POST route handler that:
    1. Reads audio blob from the incoming request (`request.formData()`)
    2. Forwards it to Sarvam AI as `multipart/form-data` with correct params
    3. Returns the transcript or a structured error

    ```ts
    // app/api/transcribe/route.ts
    import type { NextRequest } from 'next/server'

    const SARVAM_URL = 'https://api.sarvam.ai/speech-to-text'

    export async function POST(req: NextRequest): Promise<Response> {
      // 1. Parse incoming form data
      let formData: FormData
      try {
        formData = await req.formData()
      } catch {
        return Response.json({ error: 'Invalid form data' }, { status: 400 })
      }

      const audioFile = formData.get('audio')
      if (!audioFile || !(audioFile instanceof Blob)) {
        return Response.json(
          { error: 'audio field is required and must be a Blob' },
          { status: 400 }
        )
      }

      // 2. Build Sarvam AI request
      const sarvamForm = new FormData()
      sarvamForm.append('file', audioFile, 'recording.webm')
      sarvamForm.append('model', 'saaras:v3')
      sarvamForm.append('language_code', 'hi-IN')   // hint — improves accuracy
      sarvamForm.append('mode', 'codemix')           // Hinglish-aware transcription

      // 3. Call Sarvam AI
      let sarvamRes: globalThis.Response
      try {
        sarvamRes = await fetch(SARVAM_URL, {
          method: 'POST',
          headers: {
            'api-subscription-key': process.env.SARVAM_API_KEY!,
          },
          body: sarvamForm,
        })
      } catch (err) {
        console.error('[transcribe] Sarvam AI network error:', err)
        return Response.json(
          { error: 'Failed to reach Sarvam AI — check network or API key' },
          { status: 502 }
        )
      }

      // 4. Handle Sarvam error responses
      if (!sarvamRes.ok) {
        const errBody = await sarvamRes.text()
        console.error('[transcribe] Sarvam AI error:', sarvamRes.status, errBody)
        return Response.json(
          { error: `Sarvam AI returned ${sarvamRes.status}`, detail: errBody },
          { status: 502 }
        )
      }

      // 5. Parse and return transcript
      const data = await sarvamRes.json() as {
        transcript: string
        language_code: string
        language_probability: number
      }

      if (!data.transcript) {
        return Response.json(
          { error: 'Sarvam AI returned empty transcript' },
          { status: 502 }
        )
      }

      return Response.json({
        transcript: data.transcript,
        language_code: data.language_code,
        language_probability: data.language_probability,
      })
    }
    ```

    KEY RULES:
    - NEVER log `process.env.SARVAM_API_KEY` — only log error status/body
    - Use `Blob` check (not `File`) — FormData from browser sends Blob
    - filename `recording.webm` tells Sarvam the MIME type so it auto-detects codec
    - `mode: 'codemix'` is critical for Hinglish — do NOT use `transcribe`
  </action>
  <verify>
    Test-Path "app/api/transcribe/route.ts"
    npx tsc --noEmit
  </verify>
  <done>
    - `app/api/transcribe/route.ts` exists
    - Exports `async function POST`
    - Has error handling for: missing audio, network failure, Sarvam 4xx/5xx, empty transcript
    - `npx tsc --noEmit` returns 0 errors
    - SARVAM_API_KEY is server-side only (no NEXT_PUBLIC_ prefix, not logged)
  </done>
</task>

## Success Criteria
- [ ] `app/api/transcribe/route.ts` exists with POST handler
- [ ] 4 distinct error cases handled (missing audio, network, API error, empty transcript)
- [ ] TypeScript compiles clean
- [ ] API key never exposed to client (server-only route, correct env var name)

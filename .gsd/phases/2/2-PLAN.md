---
phase: 2
plan: 2
wave: 2
depends_on: "2.1"
---

# Plan 2.2: /create Page UI — Voice & Text Input

## Objective
Build the complete `/create` page as a mobile-first Client Component: voice mode (MediaRecorder → `/api/transcribe`) and text mode (textarea). After this plan, a shop owner can speak or type their shop description and receive a transcript in the browser, ready to be sent to `/api/extract`.

## Context
- `.gsd/SPEC.md` — Mobile-first, Hindi/Hinglish/English, 2-minute flow, review step after extraction
- `.gsd/phases/2/RESEARCH.md` — Sarvam AI API details, WebM format
- `app/api/transcribe/route.ts` — The server route this page calls (from Plan 2.1)
- `app/api/extract/route.ts` — The next step after transcript is ready

## Tasks

<task type="auto">
  <name>Build /create page Client Component</name>
  <files>
    app/create/page.tsx,
    app/create/create.module.css
  </files>
  <action>
    Replace the skeleton `app/create/page.tsx` with a full Client Component.

    **Architecture**: The page is "use client" because it needs:
    - `useState` for mode, recording state, transcript, loading, error
    - Browser `MediaRecorder` API for voice capture
    - `fetch` to call `/api/transcribe` and `/api/extract`

    **UI states to handle**:
    1. **Idle** — mode toggle (🎙️ Speak / ⌨️ Type), CTA to start
    2. **Recording** — animated pulse indicator, "Stop" button, max 60s timer
    3. **Processing** — spinner while Sarvam transcribes or Claude extracts
    4. **Error** — clear error message with retry button
    5. **Done** — transcript visible, "Aage Badho" (Next) button → `/review`

    **Full implementation**:

    ```tsx
    'use client'

    import { useState, useRef, useCallback } from 'react'
    import { useRouter } from 'next/navigation'
    import styles from './create.module.css'

    type Mode = 'voice' | 'text'
    type Status = 'idle' | 'recording' | 'processing' | 'done' | 'error'

    export default function CreatePage() {
      const router = useRouter()
      const [mode, setMode] = useState<Mode>('voice')
      const [status, setStatus] = useState<Status>('idle')
      const [textInput, setTextInput] = useState('')
      const [transcript, setTranscript] = useState('')
      const [errorMsg, setErrorMsg] = useState('')
      const [recordingSeconds, setRecordingSeconds] = useState(0)

      const mediaRecorderRef = useRef<MediaRecorder | null>(null)
      const chunksRef = useRef<Blob[]>([])
      const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

      // ── Voice: start recording ──────────────────────────────────────────
      const startRecording = useCallback(async () => {
        setErrorMsg('')
        setRecordingSeconds(0)

        let stream: MediaStream
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        } catch {
          setErrorMsg('Microphone access denied. Please allow mic and try again.')
          return
        }

        chunksRef.current = []
        const recorder = new MediaRecorder(stream)
        mediaRecorderRef.current = recorder

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data)
        }

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop())
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
          await transcribeAudio(audioBlob)
        }

        recorder.start(250) // collect in 250ms chunks
        setStatus('recording')

        // Max 60-second auto-stop timer
        let secs = 0
        timerRef.current = setInterval(() => {
          secs++
          setRecordingSeconds(secs)
          if (secs >= 60) stopRecording()
        }, 1000)
      }, [])

      // ── Voice: stop recording ───────────────────────────────────────────
      const stopRecording = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current)
        mediaRecorderRef.current?.stop()
        setStatus('processing')
      }, [])

      // ── Transcribe audio via /api/transcribe ────────────────────────────
      const transcribeAudio = async (audioBlob: Blob) => {
        setStatus('processing')
        const form = new FormData()
        form.append('audio', audioBlob, 'recording.webm')

        try {
          const res = await fetch('/api/transcribe', { method: 'POST', body: form })
          const data = await res.json()

          if (!res.ok || !data.transcript) {
            throw new Error(data.error || 'Transcription failed')
          }

          setTranscript(data.transcript)
          await extractAndNavigate(data.transcript)
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
          setStatus('error')
        }
      }

      // ── Submit text input ───────────────────────────────────────────────
      const handleTextSubmit = async () => {
        if (!textInput.trim()) {
          setErrorMsg('Kuch likho pehle!')
          return
        }
        setTranscript(textInput.trim())
        setStatus('processing')
        await extractAndNavigate(textInput.trim())
      }

      // ── Send to /api/extract → navigate to /review ──────────────────────
      const extractAndNavigate = async (text: string) => {
        try {
          const res = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript: text }),
          })
          const data = await res.json()

          if (!res.ok) throw new Error(data.error || 'Extraction failed')

          // Store in sessionStorage for /review page (no auth, no DB yet)
          sessionStorage.setItem('dukan_extraction', JSON.stringify(data))
          sessionStorage.setItem('dukan_transcript', text)

          setStatus('done')
          router.push('/review')
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Extraction failed')
          setStatus('error')
        }
      }

      const reset = () => {
        setStatus('idle')
        setErrorMsg('')
        setTranscript('')
        setTextInput('')
        setRecordingSeconds(0)
      }

      // ── Render ──────────────────────────────────────────────────────────
      return (
        <main className={styles.container}>
          <h1 className={styles.heading}>Apni Dukaan Batao</h1>
          <p className={styles.subheading}>
            Hindi, Hinglish, ya English mein — jo aasaan lage
          </p>

          {/* Mode toggle — only show when idle */}
          {status === 'idle' && (
            <div className={styles.modeToggle}>
              <button
                id="btn-voice-mode"
                className={`${styles.modeBtn} ${mode === 'voice' ? styles.modeBtnActive : ''}`}
                onClick={() => setMode('voice')}
              >
                🎙️ Bol ke Batao
              </button>
              <button
                id="btn-text-mode"
                className={`${styles.modeBtn} ${mode === 'text' ? styles.modeBtnActive : ''}`}
                onClick={() => setMode('text')}
              >
                ⌨️ Likh ke Batao
              </button>
            </div>
          )}

          {/* Voice mode */}
          {mode === 'voice' && status === 'idle' && (
            <div className={styles.voiceIdle}>
              <p className={styles.hint}>
                Apni dukaan ka naam, kya bechte ho, phone number aur timing batao
              </p>
              <button id="btn-start-recording" className={styles.recordBtn} onClick={startRecording}>
                🎙️ Recording Shuru Karo
              </button>
            </div>
          )}

          {status === 'recording' && (
            <div className={styles.recordingState}>
              <div className={styles.pulse} />
              <p className={styles.recordingLabel}>
                Bol rahe ho... {recordingSeconds}s / 60s
              </p>
              <button id="btn-stop-recording" className={styles.stopBtn} onClick={stopRecording}>
                ⏹ Roko
              </button>
            </div>
          )}

          {/* Text mode */}
          {mode === 'text' && status === 'idle' && (
            <div className={styles.textMode}>
              <textarea
                id="shop-description-input"
                className={styles.textarea}
                placeholder="Yahan likho: dukaan ka naam, kya bechte ho, phone number, timing..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                rows={6}
              />
              <button
                id="btn-submit-text"
                className={styles.submitBtn}
                onClick={handleTextSubmit}
                disabled={!textInput.trim()}
              >
                Aage Badho →
              </button>
            </div>
          )}

          {/* Processing */}
          {status === 'processing' && (
            <div className={styles.processing}>
              <div className={styles.spinner} />
              <p>Samajh rahe hain...</p>
            </div>
          )}

          {/* Error */}
          {status === 'error' && (
            <div className={styles.errorState}>
              <p className={styles.errorMsg}>⚠️ {errorMsg}</p>
              <button id="btn-retry" className={styles.retryBtn} onClick={reset}>
                Phir se try karo
              </button>
            </div>
          )}
        </main>
      )
    }
    ```

    Create `app/create/create.module.css` with these styles:
    ```css
    .container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 20px;
      max-width: 480px;
      margin: 0 auto;
      gap: 24px;
    }
    .heading { font-size: 1.75rem; font-weight: 700; text-align: center; margin: 0; }
    .subheading { font-size: 1rem; color: #666; text-align: center; margin: 0; }
    .modeToggle { display: flex; gap: 12px; width: 100%; }
    .modeBtn { flex: 1; padding: 12px; border: 2px solid #ddd; border-radius: 12px; background: #fff; font-size: 0.95rem; cursor: pointer; transition: all 0.2s; }
    .modeBtnActive { border-color: #1a73e8; background: #e8f0fe; font-weight: 600; }
    .hint { color: #555; font-size: 0.9rem; text-align: center; line-height: 1.5; }
    .recordBtn { width: 100%; padding: 16px; background: #1a73e8; color: #fff; border: none; border-radius: 16px; font-size: 1.1rem; font-weight: 600; cursor: pointer; }
    .recordingState { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .pulse { width: 64px; height: 64px; border-radius: 50%; background: #ea4335; animation: pulse 1s ease-in-out infinite; }
    @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.2); opacity: 0.7; } }
    .recordingLabel { font-size: 1rem; color: #333; }
    .stopBtn { padding: 12px 32px; border: 2px solid #ea4335; color: #ea4335; background: #fff; border-radius: 12px; font-size: 1rem; cursor: pointer; }
    .textarea { width: 100%; padding: 16px; border: 2px solid #ddd; border-radius: 12px; font-size: 1rem; font-family: inherit; resize: vertical; line-height: 1.5; }
    .textarea:focus { outline: none; border-color: #1a73e8; }
    .submitBtn { width: 100%; padding: 16px; background: #1a73e8; color: #fff; border: none; border-radius: 16px; font-size: 1.1rem; font-weight: 600; cursor: pointer; }
    .submitBtn:disabled { background: #ccc; cursor: not-allowed; }
    .processing { display: flex; flex-direction: column; align-items: center; gap: 16px; color: #555; }
    .spinner { width: 40px; height: 40px; border: 4px solid #ddd; border-top-color: #1a73e8; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .errorState { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .errorMsg { color: #ea4335; text-align: center; font-size: 0.95rem; }
    .retryBtn { padding: 12px 32px; border: 2px solid #1a73e8; color: #1a73e8; background: #fff; border-radius: 12px; font-size: 1rem; cursor: pointer; }
    .voiceIdle { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; }
    .textMode { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    ```
  </action>
  <verify>
    Test-Path "app/create/page.tsx"
    Test-Path "app/create/create.module.css"
    npx tsc --noEmit
    Select-String -Path "app/create/page.tsx" -Pattern "use client"
    Select-String -Path "app/create/page.tsx" -Pattern "sessionStorage"
    Select-String -Path "app/create/page.tsx" -Pattern "id=\"btn-start-recording\""
  </verify>
  <done>
    - `app/create/page.tsx` is a valid "use client" component
    - Has `id="btn-voice-mode"`, `id="btn-text-mode"`, `id="btn-start-recording"`, `id="btn-stop-recording"`, `id="btn-submit-text"`, `id="btn-retry"` for testability
    - `sessionStorage` used to pass extraction result to `/review`
    - Handles all 5 states: idle, recording, processing, error, done
    - 60-second auto-stop timer implemented
    - TypeScript compiles clean
    - `create.module.css` exists with all class names referenced in page
  </done>
</task>

## Success Criteria
- [ ] `/create` page renders voice/text toggle on `npm run dev`
- [ ] "Bol ke Batao" button opens microphone (browser permission dialog)
- [ ] Recording state shows pulse animation and second counter
- [ ] Text mode shows textarea with submit button
- [ ] Processing state shows spinner with Hindi copy
- [ ] Error state shows message and retry button
- [ ] `npx tsc --noEmit` — 0 errors
- [ ] All interactive elements have unique `id` attributes

'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import styles from './create.module.css'

type Mode = 'voice' | 'text'
type Status = 'idle' | 'recording' | 'transcribing' | 'extracting' | 'done' | 'error'

export default function CreatePage() {
  const router = useRouter()
  // "Type karo" active by default per spec
  const [mode, setMode] = useState<Mode>('text')
  const [status, setStatus] = useState<Status>('idle')
  const [textInput, setTextInput] = useState('')
  const [transcript, setTranscript] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [recordingSeconds, setRecordingSeconds] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Voice: start recording ──────────────────────────────────────────────
  const startRecording = useCallback(async () => {
    setErrorMsg('')
    setRecordingSeconds(0)

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setErrorMsg('Microphone access denied. Please allow mic permission and try again.')
      setStatus('error')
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

    // Auto-stop at 60 seconds
    let secs = 0
    timerRef.current = setInterval(() => {
      secs++
      setRecordingSeconds(secs)
      if (secs >= 60) stopRecording()
    }, 1000)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Voice: stop recording ───────────────────────────────────────────────
  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    setStatus('transcribing')
  }, [])

  // ── Call /api/transcribe with audio blob ────────────────────────────────
  const transcribeAudio = async (audioBlob: Blob) => {
    setStatus('transcribing')
    const form = new FormData()
    form.append('audio', audioBlob, 'recording.webm')

    try {
      const res = await fetch('/api/transcribe', { method: 'POST', body: form })
      const data = await res.json() as { transcript?: string; error?: string }

      if (!res.ok || !data.transcript) {
        throw new Error(data.error ?? 'Transcription failed — please try again')
      }

      setTranscript(data.transcript)
      await extractAndNavigate(data.transcript)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  // ── Submit text input ───────────────────────────────────────────────────
  const handleTextSubmit = async () => {
    const trimmed = textInput.trim()
    if (!trimmed) {
      setErrorMsg('Kuch likho pehle!')
      setStatus('error')
      return
    }
    setTranscript(trimmed)
    setStatus('extracting')
    await extractAndNavigate(trimmed)
  }

  // ── POST transcript to /api/extract → save → navigate to /review ────────
  const extractAndNavigate = async (text: string) => {
    setStatus('extracting')
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text }),
      })
      const data = await res.json() as { error?: string; shop?: unknown; needs?: string[] }

      if (!res.ok) throw new Error(data.error ?? 'Extraction failed')

      // Pass data to /review via sessionStorage
      sessionStorage.setItem('dukan_extraction', JSON.stringify(data))
      sessionStorage.setItem('dukan_transcript', text)

      setStatus('done')
      router.push('/review')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Extraction failed — please try again')
      setStatus('error')
    }
  }

  // ── Reset to idle ───────────────────────────────────────────────────────
  const reset = useCallback(() => {
    setStatus('idle')
    setErrorMsg('')
    setTranscript('')
    setTextInput('')
    setRecordingSeconds(0)
  }, [])

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <main className={styles.container}>
      {/* 🟢 Header */}
      <header className={styles.header}>
        <div className={styles.logoContainer}>
          <div className={styles.logo}>DukaanAI</div>
          <div className={styles.poweredBy}>Powered by Agentica AI labs</div>
        </div>
        <div className={styles.stepIndicator}>Step 1 of 3</div>
      </header>

      <div className={styles.content}>
        {/* 🟢 Main Section Headline */}
        <h1 className={styles.heading}>Apni dukaan ka online page banao</h1>
        <p className={styles.subheading}>
          Hindi, Hinglish ya English mein batao — 2 minute mein ready
        </p>

        {/* 🟢 Input Mode Toggle */}
        {status === 'idle' && (
          <div className={styles.modeToggle}>
            <button
              id="btn-text-mode"
              className={`${styles.modeBtn} ${mode === 'text' ? styles.modeBtnActive : ''}`}
              onClick={() => setMode('text')}
            >
              Type karo
            </button>
            <button
              id="btn-voice-mode"
              className={`${styles.modeBtn} ${mode === 'voice' ? styles.modeBtnActive : ''}`}
              onClick={() => setMode('voice')}
            >
              Bol ke batao
            </button>
          </div>
        )}

        {/* ── Text Mode ── */}
        {mode === 'text' && status === 'idle' && (
          <div className={styles.inputSection}>
            <textarea
              id="shop-description-input"
              className={styles.textarea}
              placeholder='Jaise ki —\n"Mera naam hai Sharma Kirana, Gandhi Nagar Raipur mein hoon. Aloo 30 rupaye kilo, pyaaz 25 rupaye..."'
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              rows={6}
            />
            {/* 🟢 Suggestion Chips */}
            <div className={styles.chipsRow}>
              <span className={styles.chip}>Shop ka naam</span>
              <span className={styles.chip}>Products & prices</span>
              <span className={styles.chip}>Timings</span>
              <span className={styles.chip}>Phone number</span>
              <span className={styles.chip}>Address (optional)</span>
            </div>
            {/* 🟢 CTA Button */}
            <button
              id="btn-submit-text"
              className={styles.primaryCta}
              onClick={handleTextSubmit}
              disabled={!textInput.trim()}
            >
              Aage badho →
            </button>
          </div>
        )}

        {/* ── Voice Mode ── */}
        {mode === 'voice' && status === 'idle' && (
          <div className={styles.voiceIdle}>
            <button
              id="btn-start-recording"
              className={styles.recordBtn}
              onClick={startRecording}
            >
              <span className={styles.micIcon}>🎙️</span>
              Bolna Shuru Karo
            </button>
            <div className={styles.chipsRow} style={{ justifyContent: 'center' }}>
              <span className={styles.chip}>Shop ka naam</span>
              <span className={styles.chip}>Products & prices</span>
            </div>
          </div>
        )}

        {/* ── Voice: Recording ── */}
        {status === 'recording' && (
          <div className={styles.recordingState}>
            <div className={styles.pulse} />
            <p className={styles.recordingLabel}>
              Bol rahe ho... {recordingSeconds}s / 60s
            </p>
            <button
              id="btn-stop-recording"
              className={styles.stopBtn}
              onClick={stopRecording}
            >
              ⏹ Roko aur Aage badho
            </button>
          </div>
        )}

        {/* ── Processing States ── */}
        {status === 'transcribing' && (
          <div className={styles.processing}>
            <div className={styles.spinner} />
            <p>Awaaz ko text mein badal rahe hain...</p>
          </div>
        )}

        {status === 'extracting' && (
          <div className={styles.processing}>
            <div className={styles.spinner} />
            <p>Dukaan ki details AI samajh raha hai...</p>
          </div>
        )}

        {/* ── Error ── */}
        {status === 'error' && (
          <div className={styles.errorState}>
            <p className={styles.errorMsg}>⚠️ {errorMsg}</p>
            <button id="btn-retry" className={styles.retryBtn} onClick={reset}>
              Phir se try karo
            </button>
          </div>
        )}

        {/* 🟢 Footer Trust Signals */}
        {status === 'idle' && (
          <div className={styles.trustSignals}>
            <span>• Free hai</span>
            <span>• 2 minute</span>
            <span>• No coding</span>
          </div>
        )}
      </div>
    </main>
  )
}

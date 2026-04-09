'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import styles from './create.module.css'

type Mode = 'voice' | 'text'
type Status = 'idle' | 'recording' | 'transcribing' | 'extracting' | 'done' | 'error'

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

      // Pass data to /review via sessionStorage (no auth/DB needed in Phase 4)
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
      <h1 className={styles.heading}>Apni Dukaan Batao</h1>
      <p className={styles.subheading}>
        Hindi, Hinglish, ya English mein — jo aasaan lage
      </p>

      {/* Mode toggle — hidden during active states */}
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

      {/* ── Voice: idle ── */}
      {mode === 'voice' && status === 'idle' && (
        <div className={styles.voiceIdle}>
          <p className={styles.hint}>
            Apni dukaan ka naam, kya bechte ho, phone number aur timing batao
          </p>
          <button
            id="btn-start-recording"
            className={styles.recordBtn}
            onClick={startRecording}
          >
            🎙️ Recording Shuru Karo
          </button>
        </div>
      )}

      {/* ── Voice: recording ── */}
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
            ⏹ Roko
          </button>
        </div>
      )}

      {/* ── Text: idle ── */}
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

      {/* ── Transcribing (Voice only) ── */}
      {status === 'transcribing' && (
        <div className={styles.processing}>
          <div className={styles.spinner} />
          <p>Awaaz ko text mein badal rahe hain...</p>
        </div>
      )}

      {/* ── Extracting (Both modes) ── */}
      {status === 'extracting' && (
        <div className={styles.processing}>
          <div className={styles.spinner} />
          <p>Dukaan ki details nikaal rahe hain...</p>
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
    </main>
  )
}

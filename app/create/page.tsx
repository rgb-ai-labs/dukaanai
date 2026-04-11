'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styles from './create.module.css'
import { useLanguage } from '@/lib/i18n/LanguageContext'

type Mode = 'voice' | 'text'
type Status = 'idle' | 'recording' | 'transcribing' | 'extracting' | 'done' | 'error'

export default function CreatePage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [mode, setMode] = useState<Mode>('text')
  const [status, setStatus] = useState<Status>('idle')
  const [textInput, setTextInput] = useState('')
  const [, setTranscript] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [recordingSeconds, setRecordingSeconds] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startRecording = useCallback(async () => {
    setErrorMsg('')
    setRecordingSeconds(0)

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setErrorMsg(t.create.errMicDenied)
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

    recorder.start(250)
    setStatus('recording')

    let secs = 0
    timerRef.current = setInterval(() => {
      secs++
      setRecordingSeconds(secs)
      if (secs >= 60) stopRecording()
    }, 1000)
  }, [t.create.errMicDenied]) // eslint-disable-line react-hooks/exhaustive-deps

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

  const transcribeAudio = async (audioBlob: Blob) => {
    setStatus('transcribing')
    const form = new FormData()
    form.append('audio', audioBlob, 'recording.webm')

    try {
      const res = await fetch('/api/transcribe', { method: 'POST', body: form })
      const data = (await res.json()) as { transcript?: string; error?: string }

      if (!res.ok || !data.transcript) {
        throw new Error(data.error ?? 'Transcription failed - please try again')
      }

      setTranscript(data.transcript)
      await extractAndNavigate(data.transcript)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  const handleTextSubmit = async () => {
    const trimmed = textInput.trim()
    if (!trimmed) {
      setErrorMsg(t.create.errKuchLikho)
      setStatus('error')
      return
    }
    setTranscript(trimmed)
    setStatus('extracting')
    await extractAndNavigate(trimmed)
  }

  const extractAndNavigate = async (text: string) => {
    setStatus('extracting')
    try {
      const extractRes = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text }),
      })
      const extractData = (await extractRes.json()) as { error?: string; shop?: unknown; needs?: string[] }

      if (!extractRes.ok) throw new Error(extractData.error ?? 'Extraction failed')

      sessionStorage.setItem('dukan_extraction', JSON.stringify(extractData))
      sessionStorage.setItem('dukan_transcript', text)

      setStatus('done')
      router.push('/review')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Extraction failed - please try again')
      setStatus('error')
    }
  }

  const reset = useCallback(() => {
    setStatus('idle')
    setErrorMsg('')
    setTranscript('')
    setTextInput('')
    setRecordingSeconds(0)
  }, [])

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <Link href="/" className="brandLogo brandLogo--light" style={{ textDecoration: 'none' }}>
          <div className="brandLogoIcon">D</div>
          <div className="brandLogoText">
            <span className="brandLogoName">DukaanAI</span>
            <span className="brandLogoPowered">{t.home.poweredBy}</span>
          </div>
        </Link>
        <div className={styles.stepIndicator}>{t.create.stepIndicator}</div>
      </header>

      <div className={styles.content}>
        <div className={styles.leftColumn}>
          <h1 className={styles.heading}>{t.create.heading}</h1>
          <p className={styles.subheading}>{t.create.subheading}</p>

          {status === 'idle' && (
            <div className={styles.trustSignals}>
              <span>{t.create.trustFree}</span>
              <span>{t.create.trustFast}</span>
              <span>{t.create.trustNoCode}</span>
            </div>
          )}
        </div>

        <div className={styles.rightColumn}>
          {status === 'idle' && (
            <div className={styles.modeToggle}>
              <button
                id="btn-text-mode"
                className={`${styles.modeBtn} ${mode === 'text' ? styles.modeBtnActive : ''}`}
                onClick={() => setMode('text')}
              >
                {t.create.typeMode}
              </button>
              <button
                id="btn-voice-mode"
                className={`${styles.modeBtn} ${mode === 'voice' ? styles.modeBtnActive : ''}`}
                onClick={() => setMode('voice')}
              >
                {t.create.voiceMode}
              </button>
            </div>
          )}

          {mode === 'text' && status === 'idle' && (
            <div className={styles.inputSection}>
              <textarea
                id="shop-description-input"
                className={styles.textarea}
                placeholder={t.create.placeholder}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                rows={6}
              />
              <div className={styles.chipsRow}>
                <span className={styles.chip}>{t.create.chipShopName}</span>
                <span className={styles.chip}>{t.create.chipProducts}</span>
                <span className={styles.chip}>{t.create.chipTimings}</span>
                <span className={styles.chip}>{t.create.chipPhone}</span>
                <span className={styles.chip}>{t.create.chipAddress}</span>
              </div>
              <button
                id="btn-submit-text"
                className={styles.primaryCta}
                onClick={handleTextSubmit}
              >
                {t.create.btnAageBadho}
              </button>
            </div>
          )}

          {mode === 'voice' && status === 'idle' && (
            <div className={styles.voiceIdle}>
              <button
                id="btn-start-recording"
                className={styles.recordBtn}
                onClick={startRecording}
              >
                <span className={styles.micIcon}>🎙️</span>
                {t.create.btnStartRecord}
              </button>
              <div className={styles.chipsRow} style={{ justifyContent: 'center' }}>
                <span className={styles.chip}>{t.create.chipShopName}</span>
                <span className={styles.chip}>{t.create.chipProducts}</span>
              </div>
            </div>
          )}

          {status === 'recording' && (
            <div className={styles.recordingState}>
              <div className={styles.pulse} />
              <p className={styles.recordingLabel}>
                {t.create.labelRecording} {recordingSeconds}s / 60s
              </p>
              <button
                id="btn-stop-recording"
                className={styles.stopBtn}
                onClick={stopRecording}
              >
                {t.create.btnStopRecord}
              </button>
            </div>
          )}

          {status === 'transcribing' && (
            <div className={styles.processing}>
              <div className={styles.spinner} />
              <p>{t.create.labelTranscribing}</p>
            </div>
          )}

          {status === 'extracting' && (
            <div className={styles.processing}>
              <div className={styles.spinner} />
              <p>{t.create.labelExtracting}</p>
            </div>
          )}

          {status === 'error' && (
            <div className={styles.errorState}>
              <p className={styles.errorMsg}>⚠️ {errorMsg}</p>
              <button id="btn-retry" className={styles.retryBtn} onClick={reset}>
                {t.create.btnRetry}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

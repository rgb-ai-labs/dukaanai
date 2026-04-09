# Phase 2 Research: Sarvam AI STT Integration

**Discovery Level**: 2 — New external API integration
**Date**: 2026-04-09

---

## Sarvam AI Speech-to-Text API

### Endpoint
```
POST https://api.sarvam.ai/speech-to-text
```

### Authentication
```
Header: api-subscription-key: <SARVAM_API_KEY>
```

### Request Format
`multipart/form-data` with these fields:

| Field | Value | Notes |
|---|---|---|
| `file` | audio blob | WebM, WAV, MP3, OGG, OPUS, FLAC all supported |
| `model` | `saaras:v3` | Latest recommended model |
| `language_code` | `hi-IN` | Optional hint — improves accuracy, auto-detects if omitted |
| `mode` | `codemix` | **Best for Hinglish** — handles natural Hindi-English switching |

### Mode Options
- `transcribe` — standard transcription in source language
- `codemix` — **Hinglish-native**: handles mixed Hindi + English naturally ✅ Use this
- `translate` — transcribes to English
- `verbatim` — word-for-word including fillers (um, uh)
- `translit` — romanized/Latin script output

### Response
```json
{
  "request_id": "abc123",
  "transcript": "haan bhai, dawa ki dukaan hai, crocin paracetamol rakhta hoon",
  "language_code": "hi-IN",
  "language_probability": 0.99
}
```

### Browser MediaRecorder Compatibility
- Chrome records in `audio/webm;codecs=opus` by default
- **Sarvam supports WebM** — no audio conversion needed ✅
- Best practice: 16kHz sample rate (browser default is fine)

---

## Key Decisions

1. **Use `mode: "codemix"`** — perfect for the Hinglish shop descriptions we expect
2. **Use `language_code: "hi-IN"`** as a hint (optional but improves accuracy)
3. **Build a server-side proxy** `/api/transcribe` — keeps `SARVAM_API_KEY` server-side, never exposed to browser
4. **No audio conversion** — WebM from MediaRecorder sent directly to Sarvam
5. **Max recording: 60 seconds** — enough for a shop description, stays within API limits

---

## Phase 2 Plan Structure

- **Plan 2.1** (Wave 1): `/api/transcribe` — server route accepting audio blob, calling Sarvam, returning transcript
- **Plan 2.2** (Wave 2): `/create` page UI — voice/text toggle, MediaRecorder, Sarvam call, loading states

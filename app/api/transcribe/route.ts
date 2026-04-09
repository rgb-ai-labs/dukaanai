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
  // mode: 'codemix' is critical — handles Hinglish (Hindi+English mix) natively
  const sarvamForm = new FormData()
  sarvamForm.append('file', audioFile, 'recording.webm')
  sarvamForm.append('model', 'saaras:v3')
  sarvamForm.append('language_code', 'hi-IN') // hint improves accuracy
  sarvamForm.append('mode', 'codemix')         // Hinglish-aware

  // 3. Call Sarvam AI (API key is server-side only via SARVAM_API_KEY)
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
    // Log the error type but never the API key
    console.error('[transcribe] Sarvam AI network error:', err instanceof Error ? err.message : 'Unknown')
    return Response.json(
      { error: 'Failed to reach Sarvam AI — check network or SARVAM_API_KEY' },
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

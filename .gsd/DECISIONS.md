# DECISIONS.md — Architecture Decision Record

> Log of key technical and product decisions made during the project.

---

## ADR-001: Web App First, WhatsApp Bot Deferred
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: Build web app as the primary input channel for MVP. WhatsApp bot input deferred to V2.
**Rationale**: Meta Business API verification is a multi-week process that would block MVP launch. Web app with voice input achieves the same UX goal. WhatsApp is used only for *sharing* the generated link in MVP.

---

## ADR-002: No Auth in Thin MVP
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: No login, registration, or session management in v0.1.
**Rationale**: Auth adds friction that directly contradicts the core value proposition. Phone number captured during extraction serves as a soft identity proxy. Auth system introduced in V2 after core loop is validated.

---

## ADR-003: Sarvam AI for STT over Whisper
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: Use Sarvam AI for speech-to-text instead of OpenAI Whisper.
**Rationale**: Sarvam AI is purpose-built for Indian languages (Hindi, Hinglish, regional accents). Has a free tier. Better accuracy for the target user base than a generic multilingual model.

---

## ADR-004: Claude API for NLP Extraction
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: Use Claude API to extract structured shop data from raw transcript.
**Rationale**: Existing API access. Strong performance on structured extraction tasks. Handles Hinglish and mixed-language input well with careful prompting.

---

## ADR-005: Review Step Before Publish
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: Always show a full preview/edit screen before the storefront goes live. No instant publish.
**Rationale**: Builds trust with first-time users. Reduces bad storefronts from poor transcription or extraction. Gives owners a sense of control and agency.

---

## ADR-006: Next.js App Router + Supabase
**Date**: 2026-04-09
**Status**: Accepted
**Decision**: Next.js 14 with App Router for the full-stack framework, Supabase for database and potential storage.
**Rationale**: App Router supports both SSR storefronts (SEO-friendly, fast load) and API routes in one repo. Supabase free tier is sufficient for MVP scale.

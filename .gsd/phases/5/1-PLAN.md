---
phase: 5
plan: 1
wave: 1
---

# Plan 5.1: Error Handling & Loading

## Objective
Implement robust loading states and error toast/fallback logic throughout the creation flow (`/create` -> `/review`).

## Context
- `app/create/page.tsx`
- `app/review/page.tsx`

## Tasks

<task type="auto">
  <name>Enhance /create loading state and error handling</name>
  <files>app/create/page.tsx</files>
  <action>
    1. Replace 'Uploading...', 'Transcribing...', 'Extracting data...' text with a more polished loading skeleton or spinner animation indicating backend AI activity.
    2. Ensure comprehensive `try/catch` wrapping around both the Sarvam AI proxy request and the OpenAI proxy request.
    3. Display actionable error messages if audio is too short, STT fails, or extraction stalls.
  </action>
  <verify>
    npx tsc --noEmit
  </verify>
  <done>
    - Errors correctly render to user UI rather than silently failing
    - App does not crash on API failure
  </done>
</task>

## Success Criteria
- [ ] Users see clear feedback when processing takes >5 seconds.
- [ ] Network errors print out cleanly on UI rather than just to console.

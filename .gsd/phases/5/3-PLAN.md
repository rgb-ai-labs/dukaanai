---
phase: 5
plan: 3
wave: 2
depends_on: "5.2"
---

# Plan 5.3: Field Testing Prep & Final UI Polish

## Objective
To ensure that all views are pixel-perfect and completely resilient to mobile inputs (like Hindi keyboards) before manual verification with 5 live users.

## Context
- `app/layout.tsx`
- `.gsd/ROADMAP.md`

## Tasks

<task type="auto">
  <name>Configure Global HTML Layout restrictions</name>
  <files>app/layout.tsx</files>
  <action>
    1. Ensure `<meta name="viewport" content="width=device-width, initial-scale=1">` exists to maintain responsive scaling correctly without breaking mobile browser accessibility guidelines.
    2. Confirm standard `lang="hi"` configuration is present.
  </action>
  <verify>
    Select-String -Path "app/layout.tsx" -Pattern "viewport"
  </verify>
  <done>
    - Zoom restricted accurately for app-like web views
  </done>
</task>

<task type="checkpoint:human-verify">
  <name>Conduct 5-User Field Test</name>
  <action>
    Perform a manual user field test.
    1. Open Ngrok or local tunnel pointing to localhost:3000.
    2. Hand over phone to 5 local shop owners (or proxy users).
    3. Observe if they stumble on Voice vs Text.
    4. Note down Top 3 Friction Points.
  </action>
  <done>
    - Issues documented and fixed.
  </done>
</task>

## Success Criteria
- [ ] Application is entirely ready for production deployments.

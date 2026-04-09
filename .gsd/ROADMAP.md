# ROADMAP.md

> **Milestone**: v0.1 — Thin MVP
> **Current Phase**: Not Started

---

## Must-Haves (from SPEC)

- [ ] Voice + text input in Hindi/Hinglish/English
- [ ] Claude-powered AI extraction of shop fields
- [ ] Sarvam AI STT for voice input
- [ ] Re-prompt flow for missing critical fields
- [ ] Review/edit screen before publish
- [ ] Live storefront at `/shops/[slug]`
- [ ] "Share on WhatsApp" link on completion
- [ ] Mobile-first UI (Android Chrome target)

---

## Phases

### Phase 1: Foundation
**Status**: ⬜ Not Started
**Objective**: Set up the Next.js app with Supabase, define the data schema, and create the basic routing shell. No UI, no AI yet — just a working skeleton with DB connected and all routes in place.
**Deliverables**:
- Next.js 14 App Router project scaffolded
- Supabase project and `shops` table created (all fields from SPEC data model)
- API routes stubbed: `/api/extract`, `/api/publish`
- Route structure: `/` (landing), `/create` (input), `/review` (preview/edit), `/shops/[slug]` (storefront)
- Environment variables configured

---

### Phase 2: Input Layer
**Status**: ⬜ Not Started
**Objective**: Build the `/create` page with both voice and text input modes. Voice uses Sarvam AI STT. Output is raw transcript sent to Phase 3's extraction endpoint.
**Deliverables**:
- [`/create`] Toggle between 🎙️ Voice and ⌨️ Text input modes
- Voice: browser `MediaRecorder` → audio blob → Sarvam AI STT API → transcript
- Text: multilingual textarea (Hindi/Hinglish/English, no language forcing)
- Loading state while STT processes
- Sends transcript to `/api/extract`

---

### Phase 3: AI Extraction Engine
**Status**: ⬜ Not Started
**Objective**: Build the Claude-powered extraction pipeline that converts a raw Hindi/Hinglish shop description into structured JSON, with re-prompt logic for missing critical fields.
**Deliverables**:
- `/api/extract` route: accepts transcript, returns structured shop JSON
- Claude prompt engineered for Hindi/Hinglish/English shop descriptions
- Extraction of: `shop_name`, `shop_category`, `phone_number`, `opening_hours`, `products[]`, `address`, `tagline` (AI-generated)
- Re-prompt logic: if `shop_name` or `phone_number` missing → return `{needs: ["shop_name"]}` flag → frontend shows targeted follow-up
- Auto-slug generation from shop name (`sharma-medicals`)
- Conflict-safe slug: append `-2`, `-3` if slug taken in Supabase

---

### Phase 4: Review, Publish & Storefront
**Status**: ⬜ Not Started
**Objective**: Build the review/edit screen and the final storefront page. This phase closes the core loop — owner sees their storefront preview, edits if needed, publishes, and gets a shareable link.
**Deliverables**:
- [`/review`] Pre-publish preview: shows storefront exactly as it will appear
- Inline editing for all fields (tap field → edit → update)
- Product list management: add/remove/edit products with prices
- [Publish] button → saves to Supabase → redirects to `/shops/[slug]`
- [`/shops/[slug]`] Mobile-first storefront: shop name, tagline, category badge, products grid, hours, phone CTA button
- Share screen after publish: copy link button + "Share on WhatsApp" deeplink
- Storefront loads without auth (fully public)

---

### Phase 5: Polish & Field Testing
**Status**: ⬜ Not Started
**Objective**: Harden the UX, fix edge cases from real usage, ensure performance targets are met, and prepare for field testing with 5-10 real shop owners.
**Deliverables**:
- Error handling for STT failures, API timeouts, extraction failures
- Loading skeletons and progress indicators throughout
- Mobile UI audit: tested on Android Chrome (375px viewport)
- Storefront SEO: title tag, meta description, OG image per shop
- Performance: extraction pipeline under 30 seconds
- Input page supports Hindi keyboard input correctly
- Field test with 5 real shop owners, fix top 3 friction points

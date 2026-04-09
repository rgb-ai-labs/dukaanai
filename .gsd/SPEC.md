# SPEC.md — Project Specification

> **Status**: `FINALIZED`
> **Last Updated**: 2026-04-09

---

## Vision

Dukan AI is a voice and text-to-storefront platform built for India's 63M+ small retail shop owners — kirana stores, medical shops, tailors, and local service businesses — who have zero online presence not from lack of desire, but from lack of access. A shop owner speaks or types a description of their shop in Hindi, Hinglish, or English, and within 2 minutes receives a clean, mobile-first storefront with a shareable link — no design choices, no English fluency required, no coding.

---

## Goals

1. **Prove the core loop**: Voice/text input → AI extraction → review → live storefront, end-to-end, in under 2 minutes.
2. **Eliminate onboarding friction**: No login, no account creation, no design decisions for the Thin MVP.
3. **Indian-language first**: Support Hindi, Hinglish, and English input natively via Sarvam AI (STT) and Claude (NLP extraction).
4. **Trust via review**: Always show a storefront preview before publishing — owner approves before it goes live.
5. **Shareable link as the primary deliverable**: A unique slug URL (`/shops/[slug]`) the owner can paste on WhatsApp or show to customers.

---

## Non-Goals (Out of Scope for Thin MVP)

- WhatsApp bot integration (Phase 2 — requires Meta Business API verification)
- User authentication / login system (V2)
- Subscription / payment gate via Razorpay (V2)
- Product photo uploads (paid tier, V2)
- WhatsApp Order button on storefront (paid tier, V2)
- QR code generation (V2)
- Custom domain / vanity slug (paid tier, V2)
- Admin dashboard / analytics (V2)
- SMS notifications (V2)

---

## Users

**Primary**: Indian small retail shop owners operating kirana stores, medical/pharmacy shops, tailoring & alteration shops, or local service businesses. Characteristics:
- Primarily Hindi or Hinglish speakers; limited English fluency
- Mobile-first (Android, WhatsApp daily active users)
- No prior experience with website builders
- Motivated by customer discovery and order convenience

**Secondary**: Customers of these shops — they receive the storefront link via WhatsApp and browse on mobile.

---

## Constraints

- **Technical**: Next.js (App Router) + Supabase (Postgres + Storage). Claude API for NLP extraction. Sarvam AI for Hindi/Hinglish STT.
- **Language**: AI prompts and extraction logic must handle code-switched Hindi-English (Hinglish) and regional phrasing.
- **Performance**: Storefront generation (extraction → review screen) must complete in under 30 seconds end-to-end.
- **MVP Domain**: Use `localhost:3000/shops/[slug]` as the canonical URL in MVP. Production domain TBD pre-launch.
- **Cost**: Free tiers of Sarvam AI and Claude API for MVP. No paid infra beyond Supabase free tier.
- **No login for MVP**: Storefronts are claimed by phone number only (used as identity proxy). No auth system required yet.

---

## Core User Flow (MVP)

```
1. Owner lands on web app (mobile browser)
2. Chooses input: [🎙️ Speak] or [⌨️ Type]
3. Speaks/types shop description in Hindi, Hinglish, or English
4. Sarvam AI transcribes (if voice) → Claude extracts structured data
5. If critical fields missing (name or phone) → one re-prompt
6. Review screen: preview storefront, edit any field inline
7. Owner taps [Publish] → storefront goes live at /shops/[slug]
8. Share screen: copy link + "Share on WhatsApp" deeplink
```

---

## Data Model (Extracted Fields)

| Field | Required | Example |
|---|---|---|
| `shop_name` | ✅ | "Sharma Medicals" |
| `shop_category` | Inferred | "Medical Store" |
| `phone_number` | ✅ | "9876543210" |
| `opening_hours` | Optional | "9 AM – 10 PM, Mon–Sat" |
| `products[]` | Optional | `[{name: "Crocin", price: 20}]` |
| `address` | Optional | "Near SBI Bank, Sector 14" |
| `tagline` | AI-generated | "Your neighbourhood medical store" |
| `slug` | Auto-generated | "sharma-medicals" |

---

## Success Criteria (Thin MVP)

- [ ] A shop owner can go from blank web page to live storefront in under 2 minutes
- [ ] Voice input in Hindi/Hinglish correctly extracts at minimum: shop name, phone, and product list
- [ ] Storefront renders correctly on Android mobile browser (Chrome)
- [ ] Storefront URL is shareable and loads without any login
- [ ] 5+ real shop owners successfully create a storefront in field testing
- [ ] End-to-end extraction + generation completes in under 30 seconds

---

## Milestones

| Milestone | Scope | Goal |
|---|---|---|
| **v0.1 — Thin MVP** | Web app, core loop only | Validate with 5-10 real shop owners |
| **v0.2 — V2 Growth** | Auth, subscriptions, WhatsApp bot, QR | Monetization and retention |

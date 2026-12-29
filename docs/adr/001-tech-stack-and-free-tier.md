# ADR 001: Technology Stack & Free-Tier-First Strategy

**Date:** 2026-12-28  
**Status:** Accepted

## Context
Info Hub Zimbabwe requires a unified digital ecosystem (public SEO website, multi-role portals, tutoring marketplace, LMS, volunteer accommodation network with strict safeguarding, and payment integrations) while keeping recurring costs minimal and ensuring long-term maintainability for future contributors.

## Decision
1. **Frontend & Full-Stack Framework:** **Next.js (App Router, TypeScript, Tailwind CSS)**
   - Server-side rendering & static generation for SEO and fast first-paint on low-bandwidth Zimbabwean mobile networks.
   - Component-based architecture for clean contributor onboarding.
2. **Hosting:** **Vercel (Hobby / Free Tier)** — zero-config CI/CD, edge caching, image optimization.
3. **Database, Auth & File Storage:** **Supabase (Free Tier)**
   - PostgreSQL (aligned with Master Doc Part 15.2) with Row-Level Security (RLS) for strict minor/safeguarding data isolation.
   - Built-in Auth & 1GB Storage for documents/brochures/tutor verification.
4. **Email Notifications:** **Resend (Free Tier — 3,000 emails/month)**.
5. **Video Conferencing (Phase 3):** **Jitsi Meet / Daily.co (Free Tier: 10,000 participant-mins/month)** embedded inside Info Hub.

## Unavoidable Paid / Approval-Gated Services (Highlighted)
- **EcoCash Online Payments / Merchant-to-Subscriber API (Phase 4):** Requires formal merchant/business approval in Zimbabwe and carries EcoCash transaction/disbursement fees. Per Master Doc Part 7.1, Info Hub charges 0% commission and transparently allocates third-party fees.
- **SMS / WhatsApp Business Notifications:** Beyond email, SMS/WhatsApp incur per-message carrier/Meta costs and will only be enabled when approved.

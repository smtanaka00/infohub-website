# Phase 4: EcoCash USD Payments, Automated Payouts & Info Hub Rewards

**Goal:** Implement the 0%-commission, idempotent EcoCash USD payment & automated tutor payout architecture, transparent third-party fee allocation, and duplicate-proof Info Hub Rewards ledger.

## Tasks
- [x] Author `supabase/migrations/003_payments_and_rewards.sql` (payout destinations, payment transactions, payouts, refunds/disputes, rewards ledger)
- [x] Build `src/lib/payments/provider.ts` (provider-agnostic adapter, transparent fee allocator, EcoCash USD sandbox adapter)
- [x] Build `src/app/api/payments/webhook/route.ts` (idempotent backend payment validation — never screenshots)
- [x] Build `/rewards` page showcasing Info Hub Rewards rules & redemption tiers
- [x] Verify `npm run lint` and `npm run build` pass cleanly

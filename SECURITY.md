# Security Policy — Info Hub Zimbabwe

## Reporting a Vulnerability

If you discover a security vulnerability in Info Hub Zimbabwe, please **do not open a public GitHub issue**. Instead:
- Use **GitHub Private Vulnerability Reporting** under the **Security** tab of this repository, or
- Email **info@infohubzim.org** with `[SECURITY]` in the subject line, steps to reproduce, and potential impact.

---

## Repository Protection Checklist (GitHub Settings)

To keep the repository and production deployments secure, maintain these controls on `smtanaka00/infohub-website`:

1. **Branch Protection on `main`:**
   - Require a pull request before merging (at least 1 approval).
   - Require status checks to pass (`npm run lint`, `npx tsc --noEmit`, `npm run check:contrast`, `npm run build`).
   - Disable force-pushes and branch deletion on `main`.
2. **Secret Scanning & Push Protection:**
   - Enable **GitHub Secret Scanning** and **Push Protection** under *Settings → Code security* so accidental commits of Supabase service-role keys, Resend keys, or EcoCash credentials are blocked before reaching `origin`.
3. **Dependabot Security Updates:**
   - Enable **Dependabot alerts** and **Dependabot security updates** for `npm` dependencies.
4. **Environment Hygiene:**
   - Never commit `.env.local`, `.env.*.local`, or `supabase/.temp/`.
   - Only `.env.example` (with empty secret placeholders) belongs in git.

---

## Application Security Architecture

- **Row-Level Security (RLS):** Enabled across all Supabase tables in `supabase/migrations/`. Minor/safeguarding data (Host Families, Opportunity Champions, Parent-Student links) is strictly isolated by role and consent.
- **Server-Only Secrets:** `SUPABASE_SECRET_KEY`, `PAYMENTS_WEBHOOK_SECRET`, `ECOCASH_API_KEY`, and `RESEND_API_KEY` are never prefixed with `NEXT_PUBLIC_` and must only be read in server routes/actions.
- **Webhook Verification:** `/api/payments/webhook` enforces constant-time comparison against `PAYMENTS_WEBHOOK_SECRET` via the `x-webhook-secret` header.
- **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, scoped `Permissions-Policy`).

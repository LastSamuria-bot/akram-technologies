# AKRAM TECHNOLOGIES — SaaS Platform

This folder contains the initial architecture and delivery plan for the future multi-product SaaS platform.

## Product vision

- **AkramSite AI** — AI-assisted website creation and management.
- **AkramShield AI** — security-focused tools and monitoring. Exact features and legal/safety boundaries must be defined before implementation.
- **AkramBook AI** — appointment and booking management.

A shared platform will provide sign-in, tenant/workspace management, roles, subscription entitlements, administration, and audit history.

## Documents

- [Architecture](ARCHITECTURE.md) — proposed components, data boundaries, authentication, security, and repository layout.
- [Roadmap](ROADMAP.md) — phased implementation plan, starting with the foundation and one MVP.
- [Risks and dependencies](RISKS-DEPENDENCIES.md) — key risks, mitigations, and external services.

## Current status

**Documentation only.** No application code, database schema, credentials, cloud projects, workflows, or deployments have been created by this documentation change.

The existing static website, portfolio demos, and `shop/` demo are intentionally left untouched. The platform is planned as a separate application under `platform/`.

## Proposed technology

- Web application: Next.js + TypeScript
- API: Python + FastAPI
- Database and identity: Supabase PostgreSQL + Supabase Auth
- Workflow automation: n8n
- Source control: GitHub
- Web deployment: Vercel
- Subscription provider: Stripe (planned; test mode first)

## Working rules

1. Preserve existing files; do not delete or overwrite the current website.
2. Build one product at a time. AkramSite AI is the proposed first MVP.
3. Keep secrets out of GitHub and browser code.
4. Test tenant isolation and authorization before onboarding real customers.
5. Ask for approval before major architecture changes, paid services, production launches, or destructive database operations.
6. Treat all three product names and feature scopes as product plans, not as already implemented capabilities.

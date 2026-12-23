# AKRAM TECHNOLOGIES — Risks and Dependencies

**Status:** Initial register. Revisit at every phase gate.

## Main risks and controls

| Risk | Why it matters | Planned control |
|---|---|---|
| Cross-tenant data exposure | One customer could see another customer's records. | Workspace ID on tenant data, RLS, API membership checks, automated negative tests, security review. |
| Incorrect authorization | A logged-in user may not be entitled to an action. | Server-side role and entitlement checks on every protected operation. |
| Secret leakage | Exposed keys could allow database or service compromise. | Environment secrets, no secrets in Git/browser, rotate exposed credentials, least privilege. |
| Over-engineering | Three separate services too early increases cost and complexity. | Start with a modular monolith; extract services only when justified by measured needs. |
| Scope expansion | Building three products simultaneously delays delivery. | AkramSite first; strict MVP and approval gates. |
| AI cost or unreliable output | Usage may become expensive or generated content may be inaccurate. | Provider decision, usage limits, cost monitoring, user review before publishing. |
| Payment/webhook errors | Duplicate or missed events could grant incorrect access. | Signature verification, idempotency, event storage, reconciliation tests. |
| Automation compromise | An exposed n8n workflow could trigger privileged actions. | Authenticated webhooks, least-privilege credentials, network/access controls, audit trail. |
| Product/security misuse | Security tools can be misused or exceed legal permissions. | Define Shield scope, authorized-use policy, consent, abuse controls, and review before implementation. |
| Data loss or downtime | Customer websites, bookings, or business data may become unavailable. | Backups, restore drills, monitoring, incident plan, service-provider review. |
| Vendor limits or cost changes | Supabase, Vercel, AI APIs, Stripe, and automation hosting have quotas and fees. | Track usage and pricing; avoid relying on a free tier for production guarantees. |
| Privacy and regulatory duties | Customer and end-user data may be subject to GDPR and other obligations. | Data minimization, retention policy, access controls, privacy notice, processor agreements, legal review. |

## External dependencies

| Dependency | Purpose | Needed when | Notes |
|---|---|---|---|
| GitHub | Source control and code review | Already in use | Keep current public site and demos intact. Do not commit secrets. |
| Supabase | PostgreSQL database and centralized Auth | Phase 1 | Create a development project first; review region, backups, quotas, and production pricing. |
| Vercel | Next.js hosting | After web app exists | Confirm project root, build settings, domains, and usage limits. |
| Python hosting provider | Run FastAPI | After API exists | Provider not selected yet; compare cost, EU region, logs, uptime, and deployment process. |
| n8n | Workflow automation | When a real workflow is identified | Hosting and credential security need a decision; not required for initial login/API proof. |
| Stripe | Subscription payments | Pilot/commercial phase | Use test mode first; fees, tax, refunds, and legal terms need review. |
| AI model/API provider | AI features in AkramSite/Shield/Book | When MVP feature needs AI | Provider, model, privacy terms, and usage costs not selected. |
| Email provider | Verification, notifications, booking emails | When user journeys need email | Choose provider and configure SPF/DKIM/DMARC before production sending. |
| Monitoring/error tracking | Diagnose failures and track availability | Phase 1/2 | Select a provider after reviewing privacy and cost. |

## Decisions not yet made

- Final FastAPI hosting provider and deployment region.
- Supabase project region and production backup plan.
- AI provider, model, and budget limits.
- Email and transactional notification provider.
- Stripe pricing model and tax/accounting process.
- n8n hosting model and access controls.
- Data retention periods and incident response contacts.
- Exact AkramShield AI product scope.

## Go-live checklist

Do not onboard paying customers until:

- Workspace isolation tests pass.
- RLS is enabled and reviewed on all tenant-owned tables.
- Auth and admin role checks are tested.
- Secrets are stored securely and key rotation is understood.
- Backups and a restore test are confirmed.
- Monitoring and incident response are in place.
- Stripe webhook verification and idempotency tests pass (if billing is enabled).
- Privacy, terms, retention, and support processes are reviewed.
- Production costs and provider limits are understood.

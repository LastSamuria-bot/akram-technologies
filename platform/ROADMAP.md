# AKRAM TECHNOLOGIES — Delivery Roadmap

**Principle:** Build the shared foundation, deliver one useful product, validate it, and only then begin the next product. Each phase has a review gate.

## Phase 0 — Discovery and approval

**Status: Documentation prepared.**

- [x] Inspect the existing repository and identify the current static website and shop demo.
- [x] Add initial architecture, roadmap, risk, and dependency documentation.
- [ ] Confirm the first AkramSite AI customer problem and MVP feature list.
- [ ] Confirm whether the platform will launch to invited testers first.

**Exit gate:** Approve the MVP scope and technical setup before adding application code.

## Phase 1 — Shared platform foundation

**Goal:** A secure skeleton that can support all products later. No full product suite yet.

Work items:

1. Agree final repository layout under `platform/`.
2. Create a minimal Next.js + TypeScript web application.
3. Create a minimal FastAPI application with a health-check endpoint.
4. Create Supabase development project and configure Auth.
5. Design and review SQL migrations for profiles, workspaces, workspace members, roles, and audit logs.
6. Add RLS policies and tests for workspace isolation.
7. Connect Next.js sign-in to Supabase Auth.
8. Verify the Supabase token in FastAPI and enforce workspace membership.
9. Add basic CI checks in GitHub.
10. Add structured application logs and correlation IDs.

**Milestone:** A test user can sign in, create or join a workspace, and call a protected API without seeing another workspace's data.

**Do not proceed until:** Authentication, authorization, RLS, and cross-tenant denial tests pass.

## Phase 2 — AkramSite AI MVP

**Goal:** Deliver the first product only.

Potential MVP scope to validate:

- Create a website project inside a workspace.
- Select a simple template.
- Enter business details and page content.
- Generate or edit draft copy with an AI provider (provider and cost to be approved).
- Preview the website.
- Save drafts and publish a basic site.

Build only the smallest validated feature set. Add workspace ownership to every site/project record and test RLS.

**Milestone:** A test customer can create, edit, preview, and publish one basic website.

**Dependencies:** Phase 1 foundation, AI provider decision, hosting/publishing approach, storage for assets.

## Phase 3 — AkramSite pilot and operational readiness

- Invite a small number of test users.
- Collect feedback and fix usability issues.
- Add error monitoring, backups, restore test, and support process.
- Measure usage and AI costs.
- Define initial pricing and limits.
- Add Stripe test-mode checkout and verified webhook processing only after the product flow is stable.

**Milestone:** AkramSite pilot works reliably for invited users and subscription state is synchronized in test mode.

## Phase 4 — AkramShield AI discovery and MVP

Before coding, define exact features, data sources, customer consent, legal boundaries, and abuse-prevention controls.

Then build Shield as a separate FastAPI module and Next.js product area, reusing shared identity, workspace, entitlements, and audit capabilities.

**Milestone:** A narrowly scoped Shield MVP passes security, privacy, and misuse reviews.

## Phase 5 — AkramBook AI discovery and MVP

Define booking use cases, time zones, cancellation rules, notifications, and calendar integrations.

Build a separate Book module with workspace-scoped services, availability, appointments, and booking records.

**Milestone:** A test business can configure availability and accept/manage a test booking without cross-workspace data exposure.

## Phase 6 — Shared administration and commercial launch

- Complete workspace and membership administration.
- Add plan catalogue and product entitlements.
- Add Stripe production integration only after test-mode verification and business/legal review.
- Add customer billing portal and cancellation/refund processes.
- Complete security review, privacy documentation, backup/restore test, monitoring, and incident-response plan.
- Roll out gradually.

## Approval gates

The user must approve before:

- Creating cloud projects or selecting paid hosting/services.
- Applying database migrations to a shared or production database.
- Changing the agreed architecture or splitting services.
- Enabling live payments or charging customers.
- Launching products to the public.
- Any destructive change, deletion, or overwrite.

## Beginner-friendly working method

For every milestone, provide:

1. What we are trying to achieve.
2. What files or settings will change.
3. Why the change is needed, in plain language.
4. The exact action taken and its result.
5. What remains unfinished and what approval is needed next.

Do not ask the user to paste passwords, API keys, or secret tokens into chat. Guide them to add secrets directly in the relevant provider's secure settings.

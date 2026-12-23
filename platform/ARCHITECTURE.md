# AKRAM TECHNOLOGIES — Proposed SaaS Architecture

**Status:** Proposed design; not yet implemented.  
**Decision level:** Initial architecture baseline, subject to approval before infrastructure or schema changes.

## 1. Goals

Build one SaaS platform for three independently usable products:

1. **AkramSite AI** — website creation and management.
2. **AkramShield AI** — security tools. Its precise scope, data sources, and permitted use cases must be agreed before development.
3. **AkramBook AI** — appointments, availability, and booking management.

Shared platform capabilities:

- One identity and sign-in experience.
- Multiple customer workspaces (tenants), with users belonging to one or more workspaces.
- Role-based permissions.
- A shared administration area.
- Subscription and feature-entitlement foundations.
- Secure APIs and traceable administrative/security events.

## 2. Architectural approach

### Start with a modular monolith, not three microservices

The initial backend should be one FastAPI application divided into strict modules. This is simpler and cheaper to build, test, deploy, and operate while the team and product usage are small. Each product module owns its routes, business logic, and data access boundaries.

If a product later needs independent scaling, deployment, or security isolation, it can be extracted into its own service without changing the public product concepts. Do not introduce microservices, message brokers, or Kubernetes in the first phase without evidence that they are needed.

### High-level view

```text
Customers / Platform Admin
          |
          v
 Next.js + TypeScript (Vercel)
          |
          | Supabase session / JWT
          v
      FastAPI API
          |
          +-- Identity & Workspace module
          +-- Shared Admin module
          +-- Billing & Entitlements module
          +-- Audit module
          +-- AkramSite AI module  [Phase 2]
          +-- AkramShield AI module [later]
          +-- AkramBook AI module [later]
          |
          v
 Supabase PostgreSQL + Supabase Auth
          |
          +-- tenant-scoped application data
          +-- Row-Level Security policies
          +-- audit events
          |
          +-- Stripe webhooks (planned)
          +-- n8n workflows (planned)
```

## 3. Suggested repository layout

This is a target layout, not a set of folders already created. The first implementation should add only the minimum needed for Phase 1.

```text
akram-technologies/
├── index.html                 # Existing public website — preserve
├── portfolio.html             # Existing portfolio — preserve
├── shop/                      # Existing demo store — preserve
└── platform/
    ├── README.md
    ├── ARCHITECTURE.md
    ├── ROADMAP.md
    ├── RISKS-DEPENDENCIES.md
    ├── web/                   # Next.js + TypeScript (future)
    ├── api/                   # FastAPI (future)
    ├── database/              # SQL migrations and RLS policies (future)
    ├── automation/            # n8n workflow exports (future)
    └── .env.example           # Names/placeholders only; never real secrets
```

The existing GitHub Pages website should remain separate from the SaaS application. Vercel will host the Next.js app when we reach deployment. The exact domains and routing are a later decision.

## 4. Frontend and backend responsibilities

### Next.js + TypeScript

- Customer-facing application and shared admin dashboard.
- Sign-in, sign-up, account/workspace selection, and product navigation.
- Product-specific user interfaces.
- Calls FastAPI over HTTPS; it must not contain database service-role secrets.
- UI visibility is not an authorization boundary: the API and database must enforce permissions too.

### Python + FastAPI

Start with one API deployment and clear internal modules:

- `identity`: current user and workspace membership resolution.
- `workspaces`: tenant/workspace creation and membership.
- `admin`: restricted platform administration.
- `billing`: plans, subscriptions, webhook processing, and entitlements.
- `audit`: append-only security and administrative event recording.
- `site`, `shield`, `book`: separate product modules, added in their respective phases.

Every protected request must validate the Supabase access token, resolve the user's workspace membership, check the required role/entitlement, and scope data access to the authorized workspace.

## 5. Multi-tenant data model

A tenant is a customer workspace or business account. A user may belong to multiple workspaces.

Initial conceptual tables (not yet created):

| Table | Purpose |
|---|---|
| `profiles` | Application profile linked to Supabase Auth user ID |
| `workspaces` | Customer/business workspaces |
| `workspace_members` | User-to-workspace membership and role |
| `products` | Product catalogue: site, shield, book |
| `plans` | Subscription plan definitions |
| `subscriptions` | Provider subscription references and status |
| `entitlements` | Product/features enabled for a workspace |
| `audit_logs` | Security and administrative event history |
| Product tables | Separate tables for each product, each workspace-scoped |

### Tenant isolation rules

- Every tenant-owned record must have a non-null `workspace_id`.
- PostgreSQL Row-Level Security (RLS) must be enabled on tenant-owned tables.
- Policies must verify workspace membership and role; never trust a workspace ID supplied by the browser alone.
- Use foreign keys and indexes for workspace ownership.
- Test both allowed access and denied cross-workspace access.
- Do not use a Supabase service-role key in the browser. Server-side privileged access must be tightly restricted and audited.
- Database migrations and RLS policies must be reviewed together.

## 6. Centralized authentication and authorization

Supabase Auth is the single identity provider. Users sign in once and can access products according to their workspace memberships and entitlements.

Recommended flow:

1. User signs in through Supabase Auth in the Next.js application.
2. The frontend receives a session/access token.
3. The frontend sends the token to FastAPI over HTTPS.
4. FastAPI verifies the token signature, issuer, audience/expiry as applicable, and obtains the authenticated user ID.
5. The API loads the user's membership for the requested workspace.
6. The API checks role and product entitlement before performing an operation.
7. PostgreSQL RLS provides a second enforcement layer for tenant-owned data.

Use roles such as `owner`, `admin`, `member`, and `viewer` as a starting point. Define a separate, tightly controlled platform-operator role. Do not grant platform-wide access merely because a user can access a customer workspace.

## 7. Shared administration

The shared admin dashboard should be a protected section of the Next.js application initially. It may later become a separately deployed application if operational needs justify that.

Initial admin capabilities, introduced gradually:

- View and manage workspaces.
- View memberships and roles.
- View product enablement and subscription status.
- Review audit events.
- Manage support actions with explicit authorization and audit trails.

Support staff should not automatically receive access to customer content. Sensitive actions should require a reason and create an audit event.

## 8. Subscription-ready design

Stripe is the proposed payment provider, but billing is not part of the first coding milestone.

Keep product access separate from payment-provider implementation:

- `plans` describes available plans and limits.
- `subscriptions` stores provider IDs and normalized subscription state.
- `entitlements` determines which product/features a workspace can use.
- Stripe webhook events update subscription state on the server.
- Webhook processing must verify signatures, be idempotent, and retain event IDs to prevent duplicate processing.
- Do not unlock paid features based only on a browser redirect or client-side claim.

This allows plans to be designed before live payments are enabled.

## 9. Secure APIs

Minimum requirements before real customer data:

- HTTPS for all deployed traffic.
- Verified Supabase JWT on every protected API route.
- Server-side authorization checks for workspace, role, and entitlement.
- PostgreSQL RLS on tenant-owned tables.
- Strict input validation and output filtering.
- Rate limits on authentication-sensitive and expensive endpoints.
- CORS allowlist for known application origins.
- Secure cookies/session handling following Supabase's recommended Next.js integration.
- Secrets in deployment environment variables or a secrets manager, never committed to Git.
- Dependency updates, automated tests, and security review.
- No unrestricted SQL or privileged database credentials exposed to clients.

## 10. Audit logging

Record important events with at least:

- Event ID and timestamp (UTC).
- Actor user ID (or system actor).
- Workspace ID where applicable.
- Action/event type.
- Target resource type and ID.
- Outcome (success/failure).
- Request/correlation ID.
- Minimal metadata needed to investigate the event.

Never log passwords, access tokens, secret keys, full payment-card data, or unnecessary personal data. Restrict audit-log reads and updates; application users must not be able to rewrite their own audit history. Define retention and privacy requirements before production.

## 11. n8n automation

Use n8n for non-critical orchestration such as onboarding notifications, scheduled reminders, and operational workflows.

- Trigger workflows through authenticated webhooks.
- Validate webhook signatures or shared secrets.
- Use dedicated, least-privilege credentials.
- Avoid exposing n8n publicly without access controls.
- Do not let workflows bypass tenant authorization or write arbitrary customer data.
- Important business state changes must remain in the API/database, not only inside n8n.

## 12. Deployment and source control

- GitHub remains the source of truth.
- Keep the existing static site working while platform code is developed in `platform/`.
- Use separate development and production Supabase projects when moving toward launch.
- Deploy Next.js to Vercel after the web app exists.
- Deploy FastAPI to a hosting service that supports Python ASGI applications; select the provider after comparing cost, region, logs, and operational needs.
- Use GitHub Actions for linting, tests, and build checks when application code is introduced.
- Never commit `.env` files containing real credentials.

## 13. Key architecture decisions still requiring confirmation

1. Exact MVP features for AkramSite AI.
2. Whether customers can have multiple workspaces and invite team members at launch.
3. Admin/support role boundaries.
4. Initial deployment region and data residency requirements.
5. Stripe pricing, tax handling, refunds, and subscription cancellation policy.
6. AkramShield AI's exact lawful and safe product scope.
7. Data retention, backups, and incident-response requirements.

No production infrastructure, database schema, payment processing, or product functionality is claimed to exist at this stage.

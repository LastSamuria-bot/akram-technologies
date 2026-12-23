# Web app: Supabase authentication setup

This Next.js app uses Supabase Auth with cookie-based sessions via `@supabase/ssr`.

## 1. Configure local environment

From `platform/web`, create a local file named `.env.local` with:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Use the project's publishable key only. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_*` variable or in GitHub.

## 2. Configure Supabase Auth URLs

In Supabase Dashboard, open **Authentication → URL Configuration**:

- For local development, set **Site URL** to `http://localhost:3000`.
- Add `http://localhost:3000/auth/callback` to **Redirect URLs**.
- When the app is deployed, add the exact production callback URL, for example `https://YOUR-APP-DOMAIN/auth/callback`.

The app sends email confirmations to `/auth/callback`, which exchanges the one-time authorization code for a cookie-backed session.

## 3. Run locally

Install dependencies in `platform/web`, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, choose **Sign in / Create account**, and register with an email address you can access. If email confirmation is enabled, confirm the email before signing in.

## 4. First workspace

After sign-in, open `/dashboard`. If you have no workspace, create one there. The app creates the workspace, adds the signed-in user as its owner, and registers the three product modules as disabled by default.

## Current limitations

- Authentication and workspace setup are starter functionality, not a production launch.
- Workspace invitations, member administration, password reset, MFA, rate limiting, billing provider integration, and automated end-to-end tests are not implemented yet.
- Do not use real customer data until the remaining authorization paths and deployment configuration have been tested.

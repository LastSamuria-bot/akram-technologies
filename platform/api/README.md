# AKRAM Platform API

Python FastAPI starter for the shared platform API.

## Run locally

1. Use Python 3.11 or newer.
2. Create and activate a virtual environment.
3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Copy `.env.example` to `.env` and add your Supabase project URL and anon/publishable key.
5. Start the API:

   ```bash
   uvicorn app.main:app --reload
   ```

6. Open `http://localhost:8000/health` or `http://localhost:8000/docs`.

The `/v1/me` route requires a Supabase access token in the Authorization Bearer header.

## Current limits

- No workspace tables or tenant authorization have been created yet.
- Do not use this API with real customer data.
- The health endpoint does not require authentication.
- Supabase credentials are configuration values and must never be committed.

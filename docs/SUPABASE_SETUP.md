# Supabase Setup (local development)

This project uses Supabase for auth and a small Postgres-backed `profiles` table.

Follow these steps to enable Supabase + Google OAuth locally.

1. Install Supabase CLI (optional but recommended for local DB):

```bash
npm install -g supabase
```

2. Start Supabase locally (requires Docker):

```bash
npm run supabase:start
# when ready, apply migrations
npm run supabase:db:push
```

3. Create a Supabase project (hosted) or use the local CLI project. If using hosted Supabase:
3. Create a Supabase project (hosted) or use the local CLI project.

If using hosted Supabase (recommended for production and easier OAuth configuration):

- Go to the Supabase dashboard → Authentication → Providers → Google.
- Enable Google and provide the **Client ID** and **Client Secret** from Google Cloud Console.
- Add your redirect URLs (for local dev):
  - `http://localhost:5173` (or the exact origin Vite serves on)
  - `http://localhost:5173/dashboard`

If you prefer to run a local Supabase instance for development:

- Install Docker and the Supabase CLI (`npm install -g supabase`).
- Initialize or link a local project and start the Supabase stack:

```bash
supabase init   # if starting a new local project
npm run supabase:start
```

- Push your SQL migrations (this repo includes SQL files in `supabase/migrations/`):

```bash
npm run supabase:db:push
```

4. Add environment variables (already present in `.env` example):

- `VITE_SUPABASE_URL` — your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — anon public key

Example `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

5. OAuth redirect handling:

5. OAuth redirect handling:

The app uses a redirect URL that defaults to `/dashboard` after signing in with Google. You can customize it by adding `VITE_OAUTH_REDIRECT` to your `.env` (for example `VITE_OAUTH_REDIRECT=http://localhost:5173/dashboard`). Make sure the exact URL is allowed in your Supabase provider settings.

6. Test flow:

```bash
npm run dev
# open http://localhost:5173/login
# click "Continue with Google" and complete consent
```

If you run into issues, check the browser console for errors and verify the redirect URL is allowed in Supabase and Google Cloud.

# Hawks

Hawks turns a business idea into a clickable mobile web preview. It uses guided rules and reusable preview modules. Preview actions are confined to the browser.

## Local setup

1. Install Node.js 24+ and run `npm ci`.
2. Copy `.env.example` to `.env.local` and set `HAWKS_URL=http://localhost:3000`. Use the same hostname when opening the app.
3. For a hosted database, create a Supabase project and run the SQL in `supabase/migrations/202612010001_hawks.sql` in its SQL Editor. For local Supabase with Docker running, run `npx supabase start` and `npx supabase db reset` from the repository root. The reset is for a fresh local stack and clears its data.
4. Set `SUPABASE_URL` to the Supabase API URL, `SUPABASE_PUBLISHABLE_KEY` to the publishable or anon key, and `SUPABASE_SERVICE_ROLE_KEY` to the service-role or secret key. Local credentials are displayed by `npx supabase status`. Keep the service key on the Next.js server.
5. In Supabase Auth URL Configuration, set the Site URL and allow `http://localhost:3000/auth/callback`. Enable the email provider and email/password signup. With email confirmation enabled, open the link in the same browser used for signup. A customer can also log in there after verifying their email. Keep the standard confirmation link template for PKCE.
6. Run `npm run dev` and visit `http://localhost:3000`. The landing page and sample previews work before Supabase is configured.

## Admin access

Create and confirm an administrator account in Supabase Auth. In SQL Editor, use its verified UUID:

```sql
insert into public.hawks_admins (user_id) values ('REPLACE_WITH_AUTH_USER_UUID');
```

Log in at `/login` and open `/admin/leads`. The dashboard includes anonymous drafts, search, filters, CSV export, and ordered answer history. RLS denies direct access by the anonymous and authenticated roles. The server uses the service role after verifying the draft cookie, user, or admin membership as appropriate.

## Deploy

Run `npm run build` and `npm start`, or use a Next.js host that supports dynamic routes. Set `HAWKS_URL` to the final HTTPS origin and configure the three Supabase variables in the host. In Supabase, set the production Site URL and allow `https://YOUR_HAWKS_DOMAIN/auth/callback`. Configure email delivery for your expected signup volume. The hosting proxy should overwrite the client IP header, or append the verified client IP as the last entry in `X-Forwarded-For`. Production and local Supabase projects can use separate databases.

## Existing Firstbuild data

Back up SQLite with SQLite's backup facility before retiring the old app. Set `LEGACY_SQLITE_PATH` to the backed-up file if it is outside `data/firstbuild.sqlite`. After applying the migration, run `node --env-file=.env.local scripts/import-firstbuild.mjs`. The importer matches each preview to a Supabase user by email and preserves the preview UUID and payload. Before importing, provision and verify the corresponding accounts in Supabase. Existing scrypt passwords and sessions cannot be imported into Supabase Auth. Use Supabase's email invitation or account recovery flow to set new passwords. Missing users are skipped and reported as a count. The old database captured final configurations only, so imported lead records have no per-answer history.

## Reference and acceptance

The Appnality public landing HTML showed a business idea entry, industry suggestions, examples and FAQs. The public chat HTML showed an industry/idea entry and preview/chat controls. Subsequent branching, signup, generation and the personalized preview were unavailable to verify interactively during reference review. Hawks implements those stages from the supplied brief.

With Supabase connected, run the Coffee Shop, Roofing and Other Business chat flows. Reload midway, edit an earlier answer, check the abandoned draft and ordered history as an admin, then confirm signup, generate and reopen the preview. Use a second customer to check that a different owner's preview and the admin dashboard and export are inaccessible. Test with confirmation both enabled and disabled.

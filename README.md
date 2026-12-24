# Hawk Horizon Apps

A website and no-code app builder for small businesses. Visitors answer a few questions on `/build` and watch an installable mobile app being built live for their business (50 industries, 12 design families). Every visitor, email and phone number is captured for the admin team.

## Pages
- `/` homepage
- `/build` guided app builder (chat on the left, live app on the right). `/chat` redirects here. Accepts `?idea=` and `?category=<industry key>`.
- `/contact` app specialist request form; submissions appear in the admin "Talk to an expert" tab. Apply `supabase/migrations/202612160001_expert_leads.sql` before deploying this form.
- `/blog` WordPress-backed guides, categories, and article pages. Published posts are read from the public WordPress REST API; no WordPress app password is required.
- `/app/<code>` the generated app (installable PWA, QR code, customise panel)
- `/login` admin login, `/admin` dashboard with live alerts, `/admin/leads` app-builder leads, `/admin/enquiries` homepage contact form

## Setup
1. `npm ci`
2. Supabase: run `supabase/setup.sql` once in the SQL Editor, create your admin user in Authentication → Users (auto-confirm), then run the `insert into public.hawks_admins …` line at the bottom of that file with your email.
3. Environment variables (Vercel → Settings → Environment Variables, then redeploy):
   - `HAWKS_URL` = `https://hawkhorizon.app`
   - Optional `WORDPRESS_API_URL` = the public WordPress REST API base URL (defaults to the Hawk Horizon blog API).
   - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - To show GA4 reports in `/admin/analytics`, set `GA4_PROPERTY_ID`, `GA4_OAUTH_CLIENT_ID`, `GA4_OAUTH_CLIENT_SECRET`, and `GA4_REFRESH_TOKEN`. Enable the Google Analytics Data API and authorize a Google account with Viewer access to the GA4 property. A Measurement ID alone cannot read reporting data. OAuth consent apps left in External testing mode issue refresh tokens that expire after 7 days.
   - To generate `GA4_REFRESH_TOKEN` without sending the OAuth client secret to OAuth Playground, add `http://localhost:53682/oauth2callback` as an authorized redirect URI and run `node scripts/ga4-oauth-token.mjs` in a local terminal. The script prints the authorization URL and keeps the client secret input hidden.
4. In Supabase → Authentication → URL Configuration set the Site URL to your domain and allow `<domain>/auth/callback`.
5. `npm run dev` for local development, `npm run build && npm start` for production.

## Where things live
- `lib/templates.js` – the 50 industries, their relevant features, items and design families
- `app/build/` – the builder; `app/app/` – generated app designs; `app/home/` – homepage
- `app/contact/` – app specialist request page and form
- `app/blog/` and `lib/wordpress.js` – public WordPress blog pages and API client
- `app/robots.js` and `app/sitemap.js` – crawler rules and public sitemap
- `app/admin/live.js` – live visitor alarm (sound, pop-ups, desktop notifications)
- `public/media/c/` – category photos (`<industry>-1.jpg` hero, `-2..4` items)

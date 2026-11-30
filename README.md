# Dhamet

Dhamet is a browser-based implementation of the Mauritanian strategy game. It provides computer play, online matches, player accounts, profiles, recorded results, statistics, and rankings.

## Features

- Play against the computer at multiple difficulty levels.
- Create, send, receive, accept, and decline online match invitations.
- Join active matches as a player or spectator when a seat is available.
- Resume an active online match from the same browser session.
- Create and manage a player account and profile.
- Record account-linked results, statistics, points, and rankings.
- Apply mandatory opening moves, captures, capture chains, Soufla, promotion, wins, and draws.
- Use Arabic, English, and French interfaces.
- Use responsive layouts for desktop and mobile browsers.
- Change the board orientation on supported mobile devices.

## Architecture

- Cloudflare Pages serves the website and game interface.
- A Cloudflare Worker provides authentication, account, routing, result, and match APIs.
- Durable Objects manage live online match state, account-linked statistics, and rankings.
- Cloudflare D1 stores accounts, sessions, recovery tokens, OAuth state, and routing control data.
- Shared client and server rules are stored in `dhamet/shared/`.

## Requirements

- Node.js 22 or a compatible release
- A Cloudflare account with access to Pages, Workers, Durable Objects, and D1
- A configured D1 binding and Durable Object bindings in `dhamet/worker/wrangler.toml`

## Build

```bash
npm ci
npm run prepare:pages
```

The prepared Pages output is written to `.deploy/site`.

## Deployment

Deploy the Worker and Pages project:

```bash
npm run deploy:worker
npm run deploy:pages
```

Deploy both components in sequence:

```bash
npm run deploy
```

Set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the deployment environment. Keep the D1 and Durable Object bindings aligned with the production configuration.

## Configuration

Public variables are defined in `dhamet/worker/wrangler.toml` under `[vars]`. Secrets are never committed. Set them with `wrangler secret put <NAME>` for the Worker and in the Pages project settings for the website functions.

Worker secrets:

- `INTERNAL_API_SECRET`: authenticates internal calls between the Worker and the Durable Objects.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: Google sign-in.
- `RESEND_API_KEY`: transactional email for account recovery.
- `DHAMET_BACKUP_CONTROL_SECRET`: protects the backup routing and statistics export endpoints. The GitHub Actions secret of the same name must hold the same value.
- `EXPRESS_TURN_SECRET`, or `EXPRESS_TURN_USERNAME` with `EXPRESS_TURN_CREDENTIAL`: relay credentials for live matches. `EXPRESS_TURN_URLS` overrides the relay addresses.

Pages secrets:

- `RESEND_API_KEY`: delivers the contact form to `contact@tiriscode.com`. `CONTACT_TO_EMAIL`, `CONTACT_CC_EMAIL`, and `CONTACT_FROM_EMAIL` override the default recipients and sender.

GitHub Actions secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_ANALYTICS_API_TOKEN`, `DHAMET_BACKUP_CONTROL_SECRET`, `FIREBASE_SERVICE_ACCOUNT_JSON`. `FIREBASE_ROUTE_CONTROL_TOKEN` is optional (the existing service account can be used instead).

Optional Pages binding:

- `TIRISCODE_APK_DOWNLOADS`: binding to the R2 bucket that serves application packages larger than the Pages file limit under `/assets/downloads/apps/`. Without it, the files in `site/assets/downloads/apps/` are served.

## Domain

The public domain is `tiriscode.com`. The Cloudflare Pages project is `tiriscode`. The Worker `dhamet-api`, the D1 database, the Durable Objects, the Firebase project, the Google projects, and the Android application identifiers keep their existing names, so accounts, player names, results, and statistics are preserved.

Accepted origins: `APP_ORIGIN` is the canonical origin. `APP_ALLOWED_ORIGINS` is the explicit list of origins that may start sign-in and password recovery; the previous domain stays on it during the transition. Links in sign-in redirects and recovery emails are built only from this list, and any other host receives the canonical origin. Sessions are bound to the host, so a player signs in separately on each domain.

Before the first deployment on the existing accounts (do not replace the production Worker bindings or Firebase project):

- Use the existing new Pages project `tiriscode`, set its Pages secrets, and add `tiriscode.com` as a custom domain before the production cutover. R2 is not used in the current deployment; no R2 binding is required. Preserve any APKs already served as static assets.
- Add `tiriscode.com` as a zone and add `dhamet2.tiriscode.com` to the existing backup Cloudflare Pages project and to the authorized domains in Firebase Authentication. Firebase Hosting is not used.
- If Google sign-in is enabled for the primary Worker, verify its existing OAuth client and add `https://tiriscode.com/dhamet/api/auth/google/callback`. Keep the previous callback while the previous domain is accepted. Do not create a new OAuth client merely for the domain migration.
- Verify `tiriscode.com` in Resend for the sender `noreply@tiriscode.com`, and route `contact@tiriscode.com` to the team mailbox.
- Update the GitHub variables `DHAMET_API_BASE` and `DHAMET_BACKUP_URL` if they are set. Delete the Worker variable `GOOGLE_REDIRECT_URI` if it is set; it is no longer read.

Old links: after testing both sites, create a dynamic redirect rule on the previous domain (Rules, Redirect Rules), initially 302, then 301, with the query string preserved. Keep both Worker routes and the old backup domain during the transition.

- Filter: `(http.host in {"<previous-domain>" "www.<previous-domain>"}) and not starts_with(http.request.uri.path, "/dhamet/api/")`
- Target: `concat("https://tiriscode.com", http.request.uri.path)`

Legacy page and download paths are mapped to the current pages by `site/_redirects`.

End of the transition: remove the previous domain from `APP_ALLOWED_ORIGINS`, remove its route from `dhamet/worker/wrangler.toml`, remove the `/dhamet/api/` exclusion from the redirect rule, and redeploy the Worker.

## Project Structure

- `dhamet/site/`: game interface and browser runtime
- `dhamet/worker/`: Worker routes, Durable Objects, migrations, and maintenance SQL
- `dhamet/shared/`: rules and protocol shared by the client and server
- `deploy/`: Pages and Worker deployment scripts
- `.github/workflows/`: deployment, capacity monitoring, and expired-data cleanup
- `site/`: public TirisCode website pages

## Security

Validate online moves, match state, results, and account operations on the server. Store Cloudflare credentials and access tokens in deployment secrets, not in source files or published assets.

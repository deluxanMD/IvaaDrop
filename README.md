# Ivaa Drop

Grocery delivery: a shop dashboard, a customer app, a driver app and an API, in one pnpm workspace.

## Layout

| Path                     | What it is                               |
| ------------------------ | ---------------------------------------- |
| `apps/shop-web`          | Shop dashboard (React, Vite)             |
| `apps/customer-mobile`   | Customer app (Expo, Android and iOS)     |
| `apps/driver-mobile`     | Driver app (Expo, Android and iOS)       |
| `apps/api`               | API (NestJS, Prisma, PostgreSQL)         |
| `packages/contracts`     | Zod schemas and types shared by all apps |
| `packages/api-client`    | Typed API client for the front ends      |
| `packages/utils`         | Money, phone number and order rules      |
| `packages/design-tokens` | Colours and spacing, light and dark      |
| `packages/auth-native`   | Sign-in session and hooks for mobile     |
| `packages/ui-native`     | Components shared by the mobile apps     |
| `packages/ui-web`        | Dashboard components                     |
| `packages/config`        | Shared ESLint and TypeScript config      |
| `Design/`                | Screen designs (local, not in git)       |

## Getting started

Requires Node 22.13 or later (see `.nvmrc`), pnpm 10, and Docker for the database.
Android Studio and Xcode are needed to run the mobile apps on emulators or simulators.

```bash
pnpm install
```

```bash
cp apps/api/.env.example apps/api/.env
```

Then set `AUTH_SECRET` in `apps/api/.env` (at least 32 characters):

```bash
openssl rand -base64 48
```

```bash
docker compose up -d
```

```bash
pnpm --filter @ivaadrop/api db:migrate
```

Then start what you are working on:

```bash
pnpm dev:api
```

```bash
pnpm dev:web
```

```bash
pnpm dev:customer
```

```bash
pnpm dev:driver
```

## Quality checks

| Command          | What it does                                      |
| ---------------- | ------------------------------------------------- |
| `pnpm check`     | Everything CI runs                                |
| `pnpm lint`      | ESLint with type-aware rules, no warnings allowed |
| `pnpm typecheck` | TypeScript in strict mode                         |
| `pnpm test`      | Vitest (web, API, packages) and Jest (mobile)     |
| `pnpm format`    | Prettier                                          |

Git hooks (Husky):

- **pre-commit:** lints and formats staged files
- **commit-msg:** enforces [Conventional Commits](https://www.conventionalcommits.org), such as `feat(api): add order endpoint`
- **pre-push:** type checks and tests

## Conventions

- Work on a branch and open a pull request; CI must pass before merging.
- Money is stored as whole pence.
- Put anything two apps need in `packages/`. Apps never import from other apps.
- Versions shared across the workspace live in the `catalog` in `pnpm-workspace.yaml`.
- In the mobile apps, add Expo libraries with `pnpm exec expo install <name>` so versions match the SDK.
- Never commit `.env` files. Variables prefixed `VITE_` or `EXPO_PUBLIC_` are visible to users, so keep secrets out of them.

## Deployment

The API runs on [DigitalOcean App Platform](https://docs.digitalocean.com/products/app-platform/)
with a Managed PostgreSQL cluster. `apps/api/Dockerfile` builds the image, `.do/app.yaml` describes
the app, and `.github/workflows/deploy.yml` deploys `main` after CI passes. The dashboard and the
mobile apps are not deployed yet.

Build and run the image locally from the repository root:

```bash
docker build -f apps/api/Dockerfile -t ivaadrop-api .
```

```bash
docker run --rm -p 4000:4000 -e DATABASE_URL=postgresql://ivaadrop:ivaadrop@host.docker.internal:5432/ivaadrop ivaadrop-api
```

### One-time setup

1. Create a Managed PostgreSQL 17 cluster named `ivaadrop-db` in London (`lon1`), with a database
   `ivaadrop` and a user `ivaadrop`.
2. In DigitalOcean, install the GitHub integration for this repository (Apps > Create App >
   GitHub), then create the app from the spec. Review it first, because this creates billable
   resources:

   ```bash
   doctl apps create --spec .do/app.yaml
   ```

3. Set `CORS_ORIGINS` in `.do/app.yaml` to the dashboard's real origin.
4. In GitHub, create an environment named `production` (add a required reviewer to approve each
   deploy), add the secret `DIGITALOCEAN_ACCESS_TOKEN` (a token with read and write access to
   Apps), and set the repository variable `DEPLOY_ENABLED` to `true`.

After that, every push to `main` that passes CI waits for approval and then deploys. A pre-deploy
job runs `prisma migrate deploy` before the new version takes traffic, and the health check at
`GET /health` must pass for the deploy to succeed.

### Configuration

| Variable           | Purpose                                                             |
| ------------------ | ------------------------------------------------------------------- |
| `DATABASE_URL`     | Bound to the managed database by the spec                           |
| `DATABASE_CA_CERT` | The database CA, bound by the spec; the API verifies TLS against it |
| `CORS_ORIGINS`     | Origins allowed to call the API from a browser                      |
| `PORT`             | Defaults to 4000; the spec sets `http_port` to match                |
| `AUTH_SECRET`      | SECRET: signs access tokens and keys code hashes (32+ characters)   |
| `SMS_PROVIDER`     | `twilio-verify` in production (the console sender is refused there) |
| `TWILIO_*`         | SECRETs: account SID, auth token and Verify service SID             |
| `TRUST_PROXY`      | `true` on App Platform so rate limits see the client IP             |

Set the SECRET values in the DigitalOcean dashboard after creating the app. No secret is stored in git. Add any future secret in the DigitalOcean dashboard (or as an
encrypted `type: SECRET` value) rather than in `.do/app.yaml`.

## Authentication

Customers and drivers sign in with their mobile number and a one-time code. The United Kingdom
(`GB`, +44) and Sri Lanka (`LK`, +94) are supported; the apps show a country code dropdown that
defaults to the UK, and requests carry a `country` (default `GB`). Sri Lanka is handy for testing. The flow is in
`apps/api/src/modules/auth`, with request and response shapes in `packages/contracts/src/auth.ts`
and typed calls in `@ivaadrop/api-client` (`api.auth.*`).

| Endpoint                 | Does                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `POST /auth/request-otp` | Normalises the number to E.164 for its country, sends a six-digit code (valid 5 minutes) |
| `POST /auth/verify-otp`  | Checks the code; creates the user on first success; returns a session                    |
| `PUT /users/me/profile`  | Saves first name, last name and email; needs `Authorization: Bearer <access token>`      |
| `POST /auth/refresh`     | Trades a refresh token for a new session                                                 |

- **Codes** are stored only as an HMAC keyed with `AUTH_SECRET` and the challenge id. A challenge
  is single use, locks after 5 wrong attempts and is replaced when a new code is requested. Every
  refusal returns the same `401`, so it does not reveal why.
- **Rate limits** count challenge rows in the database: 3 requests per phone number and 10 per IP
  address per 10 minutes (`429` beyond that). Set `TRUST_PROXY=true` behind a proxy.
- **Tokens:** the access token is a 15 minute HS256 JWT (`sub` is the user id). The refresh token
  is random, lasts 30 days, is stored only as a SHA-256 hash and rotates on every use. Reusing an
  old refresh token revokes all of that user's refresh tokens.
- **SMS:** `SmsSender` has a console implementation for development and tests, which prints codes
  to the API log and is refused when `NODE_ENV=production`. `SMS_PROVIDER=twilio-verify` hands
  the whole job to Twilio Verify, which generates, sends and checks the code from its own sender
  pool, so no number is needed and nothing is stored here. `twilio` sends our own codes through
  the Messages API from a Twilio number you own. A trial account can only text numbers verified
  in the Twilio console.
- **Mobile apps:** the customer and driver sign-in and verify screens call these endpoints through
  `@ivaadrop/auth-native`, which keeps the session in the device keychain or keystore
  (`expo-secure-store`) and renews it with the refresh token on launch. Set
  `EXPO_PUBLIC_API_URL` in the app's `.env` (on an Android emulator use `http://10.0.2.2:4000`).
  Signing out only forgets the session on the device; there is no server-side sign-out yet.
- **Profile:** after first sign-in both apps ask for a first name, last name and email before
  showing home. The session's `user.profile` is `null` until then. Customers browsing as guests
  are not asked, and the email address is not verified.
- Only the profile route checks the access token so far. Any UK mobile number can register, so
  the driver app's "ask the shop to add you" rule is not enforced by the API yet.

## Not set up yet

Payments, live tracking, end-to-end tests,
the dashboard and mobile deployments, and error monitoring. App icons are Expo placeholders.

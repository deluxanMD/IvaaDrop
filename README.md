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

No secret is stored in git. Add any future secret in the DigitalOcean dashboard (or as an
encrypted `type: SECRET` value) rather than in `.do/app.yaml`.

## Not set up yet

Authentication, payments, live tracking, database migrations, end-to-end tests,
the dashboard and mobile deployments, and error monitoring. App icons are Expo placeholders.

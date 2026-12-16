# CLAUDE.md

Guidance for AI agents working in this repository. Setup steps are in [README.md](README.md).

## Project

Ivaa Drop is a grocery delivery product in a pnpm workspace run by Turborepo.

| Path                     | Contents                               | Tests         |
| ------------------------ | -------------------------------------- | ------------- |
| `apps/shop-web`          | Shop staff dashboard: React 19, Vite   | Vitest        |
| `apps/customer-mobile`   | Customer app: Expo SDK 58, Expo Router | Jest          |
| `apps/driver-mobile`     | Driver app: Expo SDK 58, Expo Router   | Jest          |
| `apps/api`               | NestJS 12 (ESM), Prisma 7, PostgreSQL  | Vitest        |
| `packages/contracts`     | Zod schemas and inferred types         | Vitest        |
| `packages/utils`         | Money, phone number and order rules    | Vitest        |
| `packages/api-client`    | Typed HTTP client for the front ends   | Vitest        |
| `packages/design-tokens` | Colours, spacing, radius               | Vitest        |
| `packages/ui-web`        | Components for the dashboard           | None          |
| `packages/auth-native`   | Mobile session store and sign-in hooks | Via app tests |
| `packages/ui-native`     | Components for the mobile apps         | None          |
| `packages/config`        | Shared ESLint and TypeScript config    | None          |

## Commands

Run from the repository root.

| Command                                 | Purpose                                           |
| --------------------------------------- | ------------------------------------------------- |
| `pnpm install`                          | Install dependencies                              |
| `pnpm check`                            | Format check, lint, typecheck, tests, build       |
| `pnpm lint:fix` / `pnpm format`         | Fix lint and formatting problems                  |
| `pnpm --filter @ivaadrop/<name> test`   | Test one workspace (build its dependencies first) |
| `pnpm exec turbo run test --filter=...` | Test with dependencies built automatically        |
| `pnpm dev:api` / `pnpm dev:web`         | API on port 4000, dashboard on 5173               |
| `pnpm dev:customer` / `pnpm dev:driver` | Metro on port 8081 / 8082                         |

The API needs PostgreSQL (`docker compose up -d`) and `apps/api/.env`, copied from `.env.example`.

## Definition of done

- `pnpm check` passes with no warnings.
- New behaviour and bug fixes come with tests.
- `.env.example`, the README and this file are updated when what they describe changes.
- Say what you could not verify, such as behaviour on a device or against a real database.

## Coding style

Prettier and ESLint are the source of truth: 2 spaces, single quotes, trailing commas,
100 columns. Do not disable a lint rule or weaken a tsconfig to get a check to pass.

### Modularity

These rules apply to the whole repository: front ends, the API and the packages.

- Do not pile bulky code into a single file. Build small, reusable modules instead.
- Give each file one clear responsibility. Split a component, hook, controller, service or
  helper into its own file once it does more than one job.
- Reuse what exists before writing new code. Extract repeated UI or logic rather than copying it.
- Shared UI goes in `packages/ui-web` or `packages/ui-native`, and logic two apps need goes in
  `packages/`. Code used by one feature or API module stays in that folder.
- In `apps/api`, controllers only handle HTTP and services hold the business logic. Split a
  service that grows several concerns into focused providers, and move logic that two modules
  need into a provider one of them exports, or into a shared module.

### TypeScript

- Strict mode with `noUncheckedIndexedAccess`. Handle the `undefined` case.
- No `any`. Use `unknown` and narrow it.
- Avoid `!` and `as` casts; validate instead. `as const` is fine.
- Use inline type imports: `import { healthSchema, type Health } from '...'`.
  The API is the exception: NestJS needs runtime imports for injected classes.
- Use named exports. Default exports are only for Expo Router screens and config files.

### Naming

- Files and folders: `kebab-case` (`order-status.ts`, `screen-title.tsx`).
- Components, classes and types: `PascalCase`. Functions and variables: `camelCase`.
- Zod schemas: `orderStatusSchema`, with the type `OrderStatus` inferred from it.
- Nest files: `<name>.module.ts`, `<name>.controller.ts`, `<name>.service.ts`.

### Imports and modules

- In `apps/api` and the built packages (`contracts`, `utils`, `api-client`, `design-tokens`),
  relative imports end in `.js` (`./order.js`). Front-end apps and UI packages omit extensions.
- Import a package by name (`@ivaadrop/utils`), never by a relative path into another workspace.
- Apps never import from other apps. Code two apps need goes in `packages/`.
- Mobile apps may use the `@/` alias for their own `src/`.

### Tests

- Put unit tests next to the source as `*.test.ts(x)`.
- API tests that start the Nest app go in `apps/api/test/`.
- Mobile tests go in `__tests__/` outside `src/app/`, which Expo Router treats as routes.
- With React Native Testing Library, `await render(...)`.
- Query by role and accessible name, and test behaviour rather than implementation.

## Architecture rules

- **Contracts first.** Define request and response shapes in `packages/contracts`, then use them
  in the API and `api-client`. Parse data from outside the process with Zod.
- **Money** is an integer number of pence (`totalPence`). Format it with `formatPence`.
- **Order status** changes go through `canTransition`. The status list exists in both
  `packages/contracts` and `apps/api/prisma/schema.prisma`; change them together.
- **Features** live in `src/features/<feature>/` in front ends and `src/modules/<name>/` in the API.
  Screens and routes stay thin.
- **HTTP calls** from front ends go through `@ivaadrop/api-client`.
- **Styling** uses `@ivaadrop/design-tokens` and supports light and dark. The dashboard's
  `styles.css` still has literal colours; keep them in step with the tokens.
- **Configuration** is validated in `apps/api/src/config/env.ts`. Add new variables there and
  to `.env.example`.
- **Phone numbers** are E.164 and country-aware. Add a country in `phoneCountries`
  (`packages/utils`) and in `countryCodeSchema` (`packages/contracts`) together.
- **Auth** is phone number plus one-time code in `apps/api/src/modules/auth`. Never store or log a
  code outside `ConsoleSmsSender`, and keep every refusal at verify-OTP identical. `AUTH_SECRET`
  and `TWILIO_*` are secrets: never put values in git. `CodeVerifier` has a local
  implementation (our own codes, via `SmsSender`) and a Twilio Verify one that stores no codes.
- **Database:** Prisma migrations are committed in `apps/api/prisma/migrations`. Change the schema
  with `pnpm --filter @ivaadrop/api db:migrate`; never edit an applied migration.
- **Accessibility:** label interactive elements and give screen headings the header role.

## Designs

Screen designs are in `Design/`, named `<App> · <Screen> · <Light|Dark>.png`. Check both
versions before building a screen. The folder is not in git, so it may be missing; if it is,
ask for the designs rather than inventing the layout.

## Dependencies

- Use pnpm only. Never create `package-lock.json` or `yarn.lock`.
- Shared versions come from the `catalog` in `pnpm-workspace.yaml`; reference them as `catalog:`.
- In a mobile app, add Expo and React Native libraries with `pnpm exec expo install <name>`.
- Expo APIs change between SDKs. Read the [SDK 58 docs](https://docs.expo.dev/versions/v58.0.0/)
  before using them.
- Keep TypeScript on 6.0 and ESLint on 9 until the lint plugins support newer majors.
- `engine-strict` is on, so a new dependency must support the Node version in `.nvmrc`.

## Generated files

Do not edit `apps/api/src/generated/`, `dist/`, or `pnpm-lock.yaml` by hand. The mobile
`android/` and `ios/` folders are generated by Expo: make native changes in `app.config.ts`
or a config plugin.

## Deployment

The API deploys to DigitalOcean App Platform with Managed PostgreSQL. See the README for setup.

- `apps/api/Dockerfile` is built from the repository root (`docker build -f apps/api/Dockerfile .`),
  using `.dockerignore`. Keep it working when dependencies or build steps change, and run it as
  the non-root `node` user.
- `.do/app.yaml` is the app spec: the service, the `PRE_DEPLOY` migration job
  (`prisma migrate deploy`) and the database bindings. Keep secrets out of it.
- `.github/workflows/deploy.yml` deploys `main` after CI succeeds, behind the `production`
  environment and the `DEPLOY_ENABLED` variable. Never run it, or `doctl apps create` or `update`,
  without being asked.
- Add a new API variable in `env.ts`, `.env.example` and `.do/app.yaml`. `prisma` is a production
  dependency of the API because the image runs migrations.

## Git and safety

- Trunk-based development: `main` is the only long-lived branch. Do not create a `dev` branch.
- Branch from `main` with a short-lived `feat/...`, `fix/...` or `chore/...` branch, open a pull
  request into `main`, and squash and merge once CI passes.
- Commit or push only when asked. Never push straight to `main`.
- Use Conventional Commits: `feat(api): add order endpoint`.
- Commit under the user's own Git configuration. Do not set `user.name` or `user.email`, pass
  `--author`, or set `GIT_AUTHOR_*` / `GIT_COMMITTER_*`.
- Never add AI attribution to commits or pull requests: no `Co-Authored-By` trailer for an agent
  and no "Generated with" line.
- Do not skip hooks with `--no-verify`.
- Never commit secrets. `VITE_*` and `EXPO_PUBLIC_*` values are visible to users.
- Ask before destructive database commands (such as `prisma migrate reset`), deploying, or
  publishing app builds.

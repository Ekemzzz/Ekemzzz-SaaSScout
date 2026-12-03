# SaaS Scout

A directory for discovering SaaS products — browse tools by category, compare alternatives, read reviews, and submit your own. Think G2 / Product Hunt, built as a clean REST API + React SPA.

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS v4, Framer Motion, TanStack Query, axios |
| Backend | Node.js, Express 5, Prisma 7, zod 4 |
| Database | PostgreSQL (Neon) |
| Auth | JWT access tokens + rotating refresh tokens, bcrypt |
| Media | Cloudinary (optional) |
| Email | SMTP via nodemailer (optional) |

## Features

- Browse, search, filter, sort and paginate the tool catalog
- Tool pages with pricing, features, reviews and alternatives
- Side-by-side comparison of 2–4 tools
- Accounts: register, login, password reset via email link
- Favorites, personal dashboard, review management
- Tool submission with an admin moderation queue
- Admin panel: approvals, categories, users, stats
- Image uploads, sitemap.xml, SEO metadata and JSON-LD

## Repository layout

```
├── client/          React SPA (Vite)
│   └── src/         pages, components, lib, context
├── server/          Express API
│   ├── prisma/      schema, migrations, seed
│   └── src/         modules (auth, tools, reviews, …), middleware, utils
├── postman/         API test collections + sample upload assets
└── package.json     root scripts that run both apps together
```

## Getting started

**Prerequisites:** Node.js 22.6+ (24 recommended), npm, and a PostgreSQL database — a free [Neon](https://neon.tech) project works out of the box.

### 1. Install dependencies

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure the server

Copy `server/.env.example` to `server/.env` and fill in:

- `DATABASE_URL` — Neon **pooled** connection string (host contains `-pooler`)
- `DIRECT_URL` — Neon **direct** connection string (same host, no `-pooler`)
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — two different random secrets:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Optional services (the app boots without them):

- **Cloudinary** (`CLOUDINARY_*`) — image uploads; until set, the upload endpoint answers 503 and the submit form falls back to pasting image URLs.
- **SMTP** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`) — password-reset emails; until set, reset links are printed to the server console instead of sent.

### 3. Set up the database

```bash
cd server
npx prisma migrate deploy
npx prisma generate
cd ..
npm run db:seed
```

The seed loads 10 categories, 30 tags and a curated starter catalog of tools. It is idempotent — safe to re-run.

### 4. Run

```bash
npm run dev
```

Starts the API on **http://localhost:5000** and the website on **http://localhost:5173**. One `Ctrl+C` stops both.

## Root scripts

| Script | What it does |
|---|---|
| `npm run dev` | Run API + website together |
| `npm run dev:server` | API only (nodemon) |
| `npm run dev:client` | Website only (Vite) |
| `npm run build:client` | Production build of the website |
| `npm run preview:client` | Serve the production build locally |
| `npm run start:server` | Start the API without nodemon |
| `npm run db:check` | Verify database connectivity |
| `npm run db:seed` | Re-seed catalog data |
| `npm run prisma:generate` | Regenerate the Prisma client |
| `npm run prisma:migrate` | Create/apply a migration, then seed |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm test` | Run the API + client test suites |
| `npm run test:server` | API tests only (Vitest + supertest, needs the database) |
| `npm run test:client` | Client tests only (Vitest + Testing Library, no database) |
| `npm run lint` | ESLint over both packages |
| `npm run format` / `format:check` | Prettier write / check |

## Testing & quality

- **API tests** (`server/tests/`) — 30 end-to-end tests against the real database: auth (registration, login, refresh rotation/replay, logout), catalog, reviews, favorites, submission + moderation, the full password-reset flow (mailer mocked), validation and security headers. Rate limiting is bypassed when `NODE_ENV=test`. The suite creates its own temporary users/tool and cleans up after itself.
- **Client tests** (`client/src/**/*.test.*`) — unit/component tests for formatting helpers, the password visibility toggle and the auth pages.
- **Lint & format** — ESLint flat configs in both packages (React hooks rules on the client), Prettier configured at the root.
- **CI** — `.github/workflows/ci.yml` runs lint, client tests and the production build on every push/PR. The API-test job runs only when the repository secrets `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are configured (the database must already be seeded).

## API

All endpoints live under `/api/v1` and return a consistent envelope:

```json
{ "success": true, "data": { } }
```

Errors use the same shape with `success: false`, a `message`, and optional field `details`. Auth endpoints are rate-limited per IP.

Import the collections in `postman/` into Postman for a ready-made test suite covering auth, catalog, discovery, reviews, user features, admin and media uploads.

## Deployment

Target topology: **Vercel** (static client) + **Render** (always-on Node API) + **Neon** (PostgreSQL).

1. **API on Render** — Web Service, root directory `server`, build `npm install` (postinstall generates the Prisma client), start `npm start`. Node ≥ 22.18 is required (`engines`); the generated client is imported as TypeScript via native type stripping. Env: `NODE_ENV=production`, `DATABASE_URL` (pooled), `DIRECT_URL`, fresh `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, `CLIENT_URL` = the exact website origin, plus optional Cloudinary/SMTP groups.
2. **Client on Vercel** — root directory `client`, build `npm run build`, output `dist`. Env: `VITE_API_URL=https://<api-host>/api/v1`. `client/vercel.json` provides the SPA fallback so deep links survive refreshes.
3. **After both URLs exist** — add a rewrite in `client/vercel.json` *before* the SPA catch-all pointing `/sitemap.xml` at `https://<api-host>/sitemap.xml`, and a `Sitemap: https://<website-origin>/sitemap.xml` line in `client/public/robots.txt`, so crawlers find the sitemap on the website's own domain.
4. **GitHub Actions** — add repository secrets `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` to activate the API-test job.

Before launch: configure SMTP (otherwise reset emails are only logged), remove demo/test accounts from the database, and use production-only JWT secrets.

## Notes

- Neon's free tier sleeps after ~5 minutes idle; the first request after a pause may take a few seconds while the database wakes. The server keeps its connection pool warm to minimize this.
- `client/dist`, `node_modules` and the generated Prisma client are build artifacts — all gitignored and reproducible from source.
- Before going to production: delete any development/test accounts from the database and rotate the JWT secrets.
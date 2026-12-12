# Library Management System

A full-stack library platform where patrons browse a catalog, build a reading list, request to borrow books and book study spaces, and librarians manage requests, returns, fines and bookings.

**SDG alignment: SDG 4, Quality Education.** The app widens access to books and quiet study space. Anyone can search the catalog, and borrowing and space booking are tracked fairly, with conflicts and fines handled automatically on the server.

## Live Demo

| | URL |
|---|---|
| Frontend (Vercel) | https://library-management-system-ve1e.vercel.app |
| Backend API (Render) | https://library-management-system-3-t9d7.onrender.com |

The API runs on Render's free tier and sleeps when idle, so the first request can take up to a minute.

Demo accounts: register a patron on the site. The librarian account is created by the seed script, and its credentials are shared in the submission document, not in this repository.

## Features

**Patrons**
- Browse the catalog with a responsive grid, pagination and skeleton loading states
- Debounced live search by title or author, genre filter, and sort by title or author
- Book detail pages with availability, ratings and reviews
- Reading list with add, remove and clear, saved in localStorage across refreshes
- Register and log in with JWT authentication
- Submit borrow requests from the reading list and track them in My Activity
- Book study spaces by date and time, with server-side conflict detection

**Librarians**
- Role-protected admin pages for borrow requests and space bookings
- Approve, reject, mark borrowed, mark returned and mark overdue
- Overdue fines calculated automatically on the server when a book is returned
- Cancel bookings and filter by date or status
- Create, update and delete books and genres through the API

**Advanced feature: book reviews and star ratings**
- Patrons can review a book only after borrowing and returning it
- One review per patron per book, rating from 1 to 5, with an average rating shown

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, Tailwind CSS |
| Backend | NestJS, TypeScript, Passport JWT, class-validator, bcrypt, @nestjs/throttler |
| Database | PostgreSQL (Neon) with Prisma 6 |
| Testing | Jest, Supertest |
| Hosting | Render (API), Vercel (client) |

## Screenshots

| | |
|---|---|
| ![Catalog](docs/screenshots/01-catalog.png) Catalog with search and genre filter | ![Book detail](docs/screenshots/02-book-detail.png) Book detail with reviews |
| ![Reading list](docs/screenshots/03-reading-list.png) Reading list | ![Login](docs/screenshots/04-login.png) Login |
| ![My Activity](docs/screenshots/05-my-activity.png) My Activity | ![Admin requests](docs/screenshots/06-admin-requests.png) Admin: borrow requests with fine |
| ![Booking conflict](docs/screenshots/07-booking-conflict.png) Booking conflict error | ![Admin bookings](docs/screenshots/08-admin-bookings.png) Admin: bookings |
| ![Deep link](docs/screenshots/09-deep-link.png) Deep link refresh on /books/3 | |

## Setup

Requires Node.js 22 or newer and a PostgreSQL database (a free Neon project works).

```bash
git clone https://github.com/jumanathalie19-lab/library-management-system.git
cd library-management-system
```

**API**

```bash
cd api
npm install
cp .env.example .env        # then fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev
npx prisma db seed
npm run start:dev           # http://localhost:3000
```

Use Neon's direct connection string (not the pooled one) for `DATABASE_URL`. Generate `JWT_SECRET` with `openssl rand -hex 32`.

**Client**

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

`client/.env` holds `VITE_API_URL` (default `http://localhost:3000`).

## Environment Variables

| Where | Name | Purpose |
|---|---|---|
| API | `DATABASE_URL` | PostgreSQL connection string |
| API | `JWT_SECRET` | Signs and verifies login tokens |
| API | `CLIENT_URL` | Optional. Comma-separated allowed CORS origins |
| API | `LIBRARIAN_PASSWORD` | Optional. Password for the seeded librarian |
| Client | `VITE_API_URL` | Base URL of the API (read at build time) |

## API Routes

| Route | Access |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Public (login is rate-limited) |
| `GET /users/profile` | Logged in |
| `GET /books` (`genreId`, `search`, `page`, `limit`, `sortBy`), `GET /books/:id` | Public |
| `POST/PATCH/DELETE /books`, `/genres` | Librarian |
| `GET /genres`, `GET /genres/:id` | Public |
| `GET /books/:id/reviews` | Public |
| `POST /books/:id/reviews` | Logged in, after returning the book |
| `POST /borrow-requests`, `GET /borrow-requests/mine` | Logged in |
| `GET /admin/borrow-requests`, `PATCH /admin/borrow-requests/:id` | Librarian |
| `GET /spaces` | Public |
| `POST /bookings`, `GET /bookings/mine` | Logged in |
| `GET /admin/bookings`, `PATCH /admin/bookings/:id/cancel` | Librarian |

A Postman collection is in `docs/postman_collection.json`.

## Testing

```bash
cd api
npm test            # unit tests (mocked Prisma)
npm run test:e2e    # end-to-end tests against the full app
```

Coverage focuses on the riskiest logic:
- **Fine calculation:** on time, early, late, partial day and custom rate
- **Booking conflicts:** overlap rejected, back-to-back allowed, end before start rejected
- **Role checks:** `RolesGuard` unit tests, plus e2e tests for 401, 403 and 400 responses
- **Borrow lifecycle:** server-side fines and invalid status transitions
- **Reviews:** only returned books, one review per patron

## Schema Decisions

**Book references Genre instead of embedding it.** Book stores a `genreId` foreign key with a Prisma `@relation` rather than copying genre data into every book. A genre's name lives in one row, the database refuses a book with a missing genre, and spellings cannot drift.

**BorrowRequest snapshots `bookTitle` and `bookAuthor`.** A request is a historical record, so it stays unchanged if the catalog entry is later edited or removed.

**Enums for status fields** (`Role`, `BorrowStatus`, `BookingStatus`). A typo such as `Returned` is rejected by TypeScript and by Postgres.

**Booking dates and times are strings** (`YYYY-MM-DD`, `HH:mm`). Zero-padded strings compare correctly, which keeps the overlap query simple: an existing booking conflicts when `start < newEnd` and `end > newStart`.

**Fines are never accepted from the client.** The server computes `fineAmount` from the stored due date when a request is marked returned.

**Prisma vs a document database.** I had to decide relationships up front and run migrations before storing anything. That felt slower, but the schema now guarantees what a document store would leave to application code: valid genres, one review per user per book, and a typed client.

## Project Structure
cat > DEPLOYMENT.md << 'EOF'
# Deployment

| Part | Platform | URL |
|---|---|---|
| API | Render Web Service | https://library-management-system-3-t9d7.onrender.com |
| Client | Vercel | https://library-management-system-ve1e.vercel.app |
| Database | Neon PostgreSQL | direct (non-pooled) connection |

## API (`api/`) on Render

1. New Web Service, connected to the GitHub repo, branch `main`.
2. Settings:

| Setting | Value |
|---|---|
| Root Directory | `api` |
| Build Command | `npm install && npx prisma generate && npm run build` |
| Start Command | `npx prisma migrate deploy && node dist/main.js` |

3. Environment variables (names only):
   - `DATABASE_URL`: Neon direct connection string
   - `JWT_SECRET`: random value from `openssl rand -hex 32`
   - `CLIENT_URL`: optional, allowed frontend origin(s)
4. The production database was seeded once from my machine with `npx prisma db seed`.
5. Verified with `GET /genres` and `GET /books?limit=2`.

`NODE_ENV=production` is not set for the build, because the Nest CLI is a dev dependency.

## Client (`client/`) on Vercel

1. Import the repo as a project.
2. Settings:

| Setting | Value |
|---|---|
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

3. Environment variable: `VITE_API_URL` set to the Render API URL, with no trailing slash.
4. `client/vercel.json` rewrites every path to `index.html`, so deep links like `/books/3` work after a refresh.

## Issues Resolved

| Issue | Cause | Fix |
|---|---|---|
| `P1001: Can't reach database server` | Pooled Neon host (`-pooler`) and a sleeping free-tier database | Used the direct connection string, retried after waking the database |
| `prisma migrate dev` not available | Prisma 8 replaced the migrate workflow | Pinned `prisma@6` and `@prisma/client@6` |
| `EACCES` on global `npm install -g` | Node installed in a root-owned folder | Installed Node with nvm, which lives in the home folder |
| `ts-node` seed crash | Incompatible with the installed TypeScript | Switched the seed runner to `tsx` |
| Prisma and seed files created in the wrong folder | Commands run in the repo root instead of `api/` | Moved files and deleted the stray `package.json` and `node_modules` |
| `P1002` advisory lock timeout on deploy | Neon was asleep during `migrate deploy` | Woke the database and redeployed |
| "Could not load books" after deploy | `CLIENT_URL` on the API did not match the real frontend origin, so CORS blocked it | Removed or corrected `CLIENT_URL` |
| Client still called the old API | `VITE_API_URL` is baked in at build time | Updated the variable and redeployed the same Vercel project |
| Many duplicate Vercel projects | Re-importing the repo for each fix | Kept one project, deleted the rest, edited settings in place |
| Merge conflict on `tsconfig.build.tsbuildinfo` | Build artifact was tracked in git | Removed it from tracking and added `*.tsbuildinfo` to `.gitignore` |
| Deep link 404 on refresh | Static host looked for a file at `/books/3` | Added the SPA rewrite in `vercel.json` |
| Secrets pasted into chats | Database password and `JWT_SECRET` were shared | Rotated both and stored them only in `.env` and Render |

## Redeploying

Merging a pull request into `main` triggers both Render and Vercel. After changing `VITE_API_URL`, redeploy the Vercel project, because Vite reads it at build time. Migrations apply on each API start with `prisma migrate deploy`. Never use `migrate dev` against production.

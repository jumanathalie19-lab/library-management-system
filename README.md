# Library Management System

NestJS + Prisma + PostgreSQL (Neon) API for managing books, genres and users.

## Setup

1. `cd api && npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`
3. `npx prisma migrate dev`
4. `npx prisma db seed`
5. `npm run start:dev`

## Schema Decisions

**Why Book references Genre instead of embedding it.**
Book stores a `genreId` foreign key with a Prisma `@relation` to the Genre
table, rather than copying genre data (name, slug) into each book row.

- **Single source of truth.** A genre's name lives in one row. Renaming a
  genre is one update, not an edit to every book.
- **Data integrity.** The foreign key means a book cannot point to a genre
  that doesn't exist, and the database enforces it.
- **No duplication or drift.** Embedding would repeat the same genre data
  across many books, and inconsistent spellings would creep in.
- **Efficient queries.** Listing all books in a genre is an indexed lookup on
  `genreId`, and Prisma's `include: { genre: true }` joins the data back in
  when needed.
- **Fits the relational model.** Postgres is built around related tables,
  so a one-to-many relationship (one Genre, many Books) is the natural design.

**Role enum.** `User.role` uses a `Role` enum (`PATRON`, `LIBRARIAN`) so only
valid roles can be stored, and it supports role-based access later.

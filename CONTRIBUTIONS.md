# Contributions

This project was built solo.

## NATHALIE  (GitHub: jumanathalie19-lab)

**Backend (NestJS, Prisma, PostgreSQL)**
- Designed the Prisma schema: users with a Role enum, genres, books, reviews, borrow requests, spaces and bookings, plus all migrations and the seed script
- Built CRUD for books and genres with validated DTOs, search, genre filtering, sorting and pagination
- Built registration and login with bcrypt and JWT, plus a `RolesGuard` that restricts librarian routes, and a rate-limited login
- Built borrow requests with a status lifecycle and server-calculated overdue fines
- Built space bookings with a server-side overlap check
- Built the book reviews and ratings feature (advanced feature)
- Wrote unit tests (fine calculator, bookings, borrow requests, roles guard, reviews) and end-to-end security tests

**Frontend (React)**
- Built the catalog with debounced search, genre filter, sort, pagination and skeleton loading
- Built the book detail page, reading list with localStorage persistence, login and register pages, protected routes, and the borrow request and space booking flows
- Built the librarian admin pages and the reviews component

**Deployment and documentation**
- Deployed the API to Render with Neon, and the client to Vercel
- Diagnosed and fixed deployment issues (see DEPLOYMENT.md)
- Wrote the README, DEPLOYMENT.md, Postman collection and screenshots
- Used feature branches and pull requests into `main`

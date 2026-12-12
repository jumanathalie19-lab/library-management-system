import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const genres = [
  { name: 'Fiction', slug: 'fiction' },
  { name: 'Science Fiction', slug: 'science-fiction' },
  { name: 'History', slug: 'history' },
  { name: 'Technology', slug: 'technology' },
];

const books = [
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', genre: 'fiction' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', genre: 'fiction' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genre: 'fiction' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'fiction' },
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', genre: 'science-fiction' },
  { title: 'Neuromancer', author: 'William Gibson', isbn: '9780441569595', genre: 'science-fiction' },
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '9780441478125', genre: 'science-fiction' },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: '9780553293357', genre: 'science-fiction' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316110', genre: 'history' },
  { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780393317558', genre: 'history' },
  { title: 'The Silk Roads', author: 'Peter Frankopan', isbn: '9781101912379', genre: 'history' },
  { title: "A People's History of the United States", author: 'Howard Zinn', isbn: '9780062397348', genre: 'history' },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'technology' },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '9780135957059', genre: 'technology' },
  { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9781449373320', genre: 'technology' },
  { title: 'Refactoring', author: 'Martin Fowler', isbn: '9780134757599', genre: 'technology' },
];

async function main() {
  const genreIds: Record<string, number> = {};
  for (const g of genres) {
    const genre = await prisma.genre.upsert({
      where: { slug: g.slug },
      update: {},
      create: g,
    });
    genreIds[g.slug] = genre.id;
  }

  for (const b of books) {
    await prisma.book.upsert({
      where: { isbn: b.isbn },
      update: {},
      create: {
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genreIds[b.genre],
      },
    });
  }

  // Local-development librarian. Override the password with LIBRARIAN_PASSWORD in .env.
  const librarianPassword = process.env.LIBRARIAN_PASSWORD ?? 'ChangeMe123!';
  await prisma.user.upsert({
    where: { email: 'librarian@library.test' },
    update: {},
    create: {
      email: 'librarian@library.test',
      name: 'Head Librarian',
      password: await bcrypt.hash(librarianPassword, 10),
      role: 'LIBRARIAN',
    },
  
  });
  
  const spaces = [
    { name: 'Room A', capacity: 4 },
    { name: 'Room B', capacity: 6 },
    { name: 'Quiet Study Pod', capacity: 1 },
  ];
  for (const s of spaces) {
    await prisma.space.upsert({
      where: { name: s.name },
      update: {},
      create: s,
    });
  }
    console.log(`Seeded ${genres.length} genres, ${books.length} books, ${spaces.length} spaces, 1 librarian`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

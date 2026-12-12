import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="block rounded border bg-white p-4 shadow-sm hover:shadow-md"
    >
      <h3 className="font-semibold">{book.title}</h3>
      <p className="text-sm text-gray-600">by {book.author}</p>
      <p className="mt-2 text-xs text-gray-500">{book.genre?.name}</p>
      <p
        className={`mt-2 text-xs font-medium ${
          book.availableCopies > 0 ? 'text-green-700' : 'text-red-700'
        }`}
      >
        {book.availableCopies > 0
          ? `${book.availableCopies} available`
          : 'Unavailable'}
      </p>
    </Link>
  );
}

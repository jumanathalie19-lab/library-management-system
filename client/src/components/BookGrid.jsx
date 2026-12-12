import { useEffect, useState } from 'react';
import api from '../api';
import BookCard from './BookCard';


const LIMIT = 6;
const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3';

function BookCardSkeleton() {
  return (
    <div className="animate-pulse rounded border bg-white p-4 shadow-sm">
      <div className="h-5 w-3/4 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-gray-200" />
      <div className="mt-4 h-3 w-1/3 rounded bg-gray-200" />
      <div className="mt-3 h-3 w-1/4 rounded bg-gray-200" />
    </div>
  );
}

export default function BookGrid({ search, genreId, sortBy, page, onPageChange }) {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    api
      .get('/books', {
        params: {
          search: search || undefined,
          genreId: genreId || undefined,
          sortBy: sortBy || undefined,
          page,
          limit: LIMIT,
        },
      })
      .then((res) => {
        if (ignore) return;
        setBooks(res.data.data);
        setMeta(res.data.meta);
      })
      .catch(() => {
        if (!ignore) setError('Could not load books. Is the API running?');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [search, genreId, sortBy, page]);

  if (loading) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Loading books">
        {Array.from({ length: LIMIT }, (_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (error) return <p className="text-red-700">{error}</p>;
  if (books.length === 0) return <p>No books match your search.</p>;

  return (
    <>
      <p className="mb-3 text-sm text-gray-600">{meta.total} books</p>
      <div className={GRID}>
        {books.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          className="rounded border px-3 py-1 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span className="text-sm">
          Page {meta.page ?? page} of {meta.totalPages}
        </span>
        <button
          className="rounded border px-3 py-1 disabled:opacity-40"
          disabled={page >= meta.totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}

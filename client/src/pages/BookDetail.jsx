import { useReadingList } from '../context/ReadingListContext';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import Reviews from '../components/Reviews';

export default function BookDetail() {
  const { readingList, dispatch } = useReadingList();
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    setBook(null);

    api
      .get(`/books/${id}`)
      .then((res) => {
        if (!ignore) setBook(res.data);
      })
      .catch((err) => {
        if (ignore) return;
        setError(
          err.response?.status === 404
            ? 'Book not found.'
            : 'Could not load this book.',
        );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  return (
    <div>
      <Link to="/" className="text-sm text-blue-700 hover:underline">
        &larr; Back to catalog
      </Link>

      {loading && (
        <div className="mt-4 animate-pulse rounded border bg-white p-6">
          <div className="h-7 w-2/3 rounded bg-gray-200" />
          <div className="mt-3 h-4 w-1/3 rounded bg-gray-200" />
          <div className="mt-6 h-4 w-full rounded bg-gray-200" />
          <div className="mt-2 h-4 w-5/6 rounded bg-gray-200" />
        </div>
      )}
      {error && <p className="mt-4 text-red-700">{error}</p>}

      {book && (
        <div className="mt-4 rounded border bg-white p-6">
          <h1 className="text-2xl font-bold">{book.title}</h1>
          <p className="mt-1 text-gray-600">by {book.author}</p>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <dt className="text-gray-500">Genre</dt>
            <dd>{book.genre?.name}</dd>
            <dt className="text-gray-500">ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt className="text-gray-500">Copies</dt>
            <dd>
              {book.availableCopies} of {book.totalCopies} available
            </dd>
          </dl>
                    <button
            className="mt-4 rounded bg-blue-600 px-3 py-2 text-sm text-white"
            onClick={() =>
              dispatch(
                readingList.some((b) => b.id === book.id)
                  ? { type: 'REMOVE_BOOK', payload: book.id }
                  : {
                      type: 'ADD_BOOK',
                      payload: { id: book.id, title: book.title, author: book.author },
                    },
              )
            }
          >
            {readingList.some((b) => b.id === book.id)
              ? 'Remove from reading list'
              : 'Add to reading list'}
          </button>
          <Reviews bookId={book.id} />
        </div>
      )}
    </div>
  );
}

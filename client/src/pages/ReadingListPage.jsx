import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { errorMessage } from '../errors';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestToBorrow = async () => {
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.post('/borrow-requests', {
        bookIds: readingList.map((b) => b.id),
      });
      dispatch({ type: 'CLEAR_LIST' });
      navigate('/my-requests');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (readingList.length === 0) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold">Reading List</h1>
        <p>
          Your list is empty.{' '}
          <Link to="/" className="text-blue-700 hover:underline">
            Browse the catalog
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reading List ({readingList.length})</h1>
        <button
          onClick={() => dispatch({ type: 'CLEAR_LIST' })}
          className="rounded border px-3 py-1 text-sm hover:bg-gray-100"
        >
          Clear list
        </button>
      </div>
      <ul className="space-y-2">
        {readingList.map((b) => (
          <li key={b.id} className="flex items-center justify-between rounded border bg-white p-3">
            <Link to={`/books/${b.id}`} className="hover:underline">
              <span className="font-medium">{b.title}</span>
              <span className="text-sm text-gray-600"> by {b.author}</span>
            </Link>
            <button
              onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: b.id })}
              className="text-sm text-red-700 hover:underline"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      <button
        onClick={requestToBorrow}
        disabled={submitting}
        className="mt-4 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {submitting ? 'Sending...' : token ? 'Request to borrow' : 'Log in to request'}
      </button>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import api from '../api';
import { errorMessage } from '../errors';
import { useAuth } from '../context/AuthContext';

export default function Reviews({ bookId }) {
  const { token } = useAuth();
  const [data, setData] = useState({ average: null, count: 0, reviews: [] });
  const [form, setForm] = useState({ rating: '5', comment: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    api.get(`/books/${bookId}/reviews`).then((res) => setData(res.data)).catch(() => {});
  }, [bookId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/books/${bookId}/reviews`, {
        rating: Number(form.rating),
        comment: form.comment || undefined,
      });
      setForm({ rating: '5', comment: '' });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <section className="mt-6">
      <h2 className="text-xl font-bold">Reviews</h2>
      <p className="text-sm text-gray-600">
        {data.count === 0
          ? 'No reviews yet.'
          : `${data.average.toFixed(1)} out of 5 from ${data.count} review${data.count === 1 ? '' : 's'}`}
      </p>

      <ul className="mt-3 space-y-2">
        {data.reviews.map((r) => (
          <li key={r.id} className="rounded border bg-white p-3 text-sm">
            <span className="text-amber-600" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</span>
            <span className="ml-2 font-medium">{r.user?.name}</span>
            {r.comment && <p className="mt-1 text-gray-700">{r.comment}</p>}
          </li>
        ))}
      </ul>

      {token ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          <select
            className="rounded border px-3 py-2"
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
            aria-label="Rating"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} stars</option>
            ))}
          </select>
          <textarea
            className="w-full rounded border px-3 py-2"
            placeholder="Write a review (optional)"
            maxLength={1000}
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50"
          >
            {submitting ? 'Posting...' : 'Post review'}
          </button>
        </form>
      ) : (
        <p className="mt-3 text-sm">Log in to review books you have returned.</p>
      )}
    </section>
  );
}

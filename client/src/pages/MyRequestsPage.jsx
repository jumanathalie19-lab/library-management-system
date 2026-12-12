import { useEffect, useState } from 'react';
import api from '../api';

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/borrow-requests/mine'), api.get('/bookings/mine')])
      .then(([r, b]) => {
        setRequests(r.data);
        setBookings(b.data);
      })
      .catch(() => setError('Could not load your activity.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-700">{error}</p>;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="mb-3 text-2xl font-bold">My Borrow Requests</h1>
        {requests.length === 0 ? (
          <p>No borrow requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full rounded border bg-white text-left text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="p-2">Book</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Requested</th>
                  <th className="p-2">Due</th>
                  <th className="p-2">Returned</th>
                  <th className="p-2">Fine</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b">
                    <td className="p-2">{r.bookTitle}</td>
                    <td className="p-2">{r.status}</td>
                    <td className="p-2">{fmt(r.requestDate)}</td>
                    <td className="p-2">{fmt(r.dueDate)}</td>
                    <td className="p-2">{fmt(r.returnDate)}</td>
                    <td className="p-2">{r.fineAmount > 0 ? r.fineAmount : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">My Space Bookings</h2>
        {bookings.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <ul className="space-y-2">
            {bookings.map((b) => (
              <li key={b.id} className="rounded border bg-white p-3 text-sm">
                <span className="font-medium">{b.space.name}</span> on {b.date}, {b.startTime} to {b.endTime}
                <span className="ml-2 text-gray-600">({b.status})</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import api from '../../api';
import { errorMessage } from '../../errors';

export default function AdminBookings() {
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/bookings', { params: { date: date || undefined } })
      .then((res) => setRows(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (id) => {
    setError('');
    try {
      await api.patch(`/admin/bookings/${id}/cancel`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Space Bookings</h1>
        <input
          type="date"
          aria-label="Filter by date"
          className="rounded border px-3 py-2"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full rounded border bg-white text-left text-sm">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="p-2">Space</th>
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Patron</th>
                <th className="p-2">Status</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-b">
                  <td className="p-2">{b.space.name}</td>
                  <td className="p-2">{b.date}</td>
                  <td className="p-2">{b.startTime} to {b.endTime}</td>
                  <td className="p-2">{b.user?.name}</td>
                  <td className="p-2">{b.status}</td>
                  <td className="p-2">
                    {b.status === 'CONFIRMED' && (
                      <button
                        onClick={() => cancel(b.id)}
                        className="rounded border px-2 py-1 text-xs hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

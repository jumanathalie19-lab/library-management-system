import { useCallback, useEffect, useState } from 'react';
import api from '../../api';
import { errorMessage } from '../../errors';

const NEXT = {
  REQUESTED: ['APPROVED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
};
const STATUSES = Object.keys(NEXT);
const label = (s) => (s === 'CANCELLED' ? 'Reject / Cancel' : s === 'RETURNED' ? 'Mark returned' : s === 'BORROWED' ? 'Mark borrowed' : s === 'APPROVED' ? 'Approve' : 'Mark overdue');
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function AdminBorrowRequests() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/borrow-requests', { params: { status: status || undefined } })
      .then((res) => setRows(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const change = async (id, next) => {
    setError('');
    try {
      await api.patch(`/admin/borrow-requests/${id}`, { status: next });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Borrow Requests</h1>
        <select
          aria-label="Filter by status"
          className="rounded border px-3 py-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full rounded border bg-white text-left text-sm">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="p-2">Patron</th>
                <th className="p-2">Book</th>
                <th className="p-2">Status</th>
                <th className="p-2">Due</th>
                <th className="p-2">Fine</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b align-top">
                  <td className="p-2">{r.user?.name}</td>
                  <td className="p-2">{r.bookTitle}</td>
                  <td className="p-2">{r.status}</td>
                  <td className="p-2">{fmt(r.dueDate)}</td>
                  <td className="p-2">{r.fineAmount > 0 ? r.fineAmount : '-'}</td>
                  <td className="space-x-2 p-2">
                    {NEXT[r.status].map((next) => (
                      <button
                        key={next}
                        onClick={() => change(r.id, next)}
                        className="rounded border px-2 py-1 text-xs hover:bg-gray-100"
                      >
                        {label(next)}
                      </button>
                    ))}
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

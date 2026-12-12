import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { errorMessage } from '../errors';

const EMPTY = { spaceId: '', date: '', startTime: '', endTime: '' };
const today = () => new Date().toISOString().slice(0, 10);

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/spaces')
      .then((res) => setSpaces(res.data))
      .catch(() => setError('Could not load study spaces.'));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (form.endTime <= form.startTime) {
      setError('End time must be after the start time.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.post('/bookings', { ...form, spaceId: Number(form.spaceId) });
      setMessage('Booking confirmed.');
      setForm(EMPTY);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Book a Study Space</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <select
          name="spaceId"
          required
          className="w-full rounded border px-3 py-2"
          value={form.spaceId}
          onChange={handleChange}
        >
          <option value="">Select a study space</option>
          {spaces.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.capacity} {s.capacity === 1 ? 'seat' : 'seats'})
            </option>
          ))}
        </select>
        <input
          type="date"
          name="date"
          required
          min={today()}
          className="w-full rounded border px-3 py-2"
          value={form.date}
          onChange={handleChange}
        />
        <div className="flex gap-3">
          <input
            type="time"
            name="startTime"
            required
            className="w-full rounded border px-3 py-2"
            value={form.startTime}
            onChange={handleChange}
          />
          <input
            type="time"
            name="endTime"
            required
            className="w-full rounded border px-3 py-2"
            value={form.endTime}
            onChange={handleChange}
          />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        {message && (
          <p className="text-sm text-green-700">
            {message}{' '}
            <Link to="/my-requests" className="underline">View my bookings</Link>
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
        >
          {submitting ? 'Booking...' : 'Request Booking'}
        </button>
      </form>
    </div>
  );
}

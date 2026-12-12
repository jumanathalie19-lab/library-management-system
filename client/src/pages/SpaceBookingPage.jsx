import { useState } from 'react';

const SPACES = [
  { id: '1', name: 'Room A (4 seats)' },
  { id: '2', name: 'Room B (6 seats)' },
  { id: '3', name: 'Quiet Study Pod (1 seat)' },
];

const EMPTY = { spaceId: '', date: '', startTime: '', endTime: '' };

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('');
    if (form.endTime <= form.startTime) {
      setError('End time must be after the start time.');
      return;
    }
    setError('');
    // Next week: POST this to the bookings endpoint.
    console.log('Booking request', form);
    setMessage('Booking request captured. It will be sent to the API next week.');
    setForm(EMPTY);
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
          {SPACES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          name="date"
          required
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
        {message && <p className="text-sm text-green-700">{message}</p>}
        <button
          type="submit"
          className="w-full rounded bg-blue-600 px-3 py-2 text-white"
        >
          Request Booking
        </button>
      </form>
    </div>
  );
}

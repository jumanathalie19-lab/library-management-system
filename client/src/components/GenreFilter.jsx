import { useEffect, useState } from 'react';
import api from '../api';

export default function GenreFilter({ value, onChange }) {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    api
      .get('/genres')
      .then((res) => setGenres(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <select
      className="rounded border px-3 py-2"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All genres</option>
      {genres.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name}
        </option>
      ))}
    </select>
  );
}

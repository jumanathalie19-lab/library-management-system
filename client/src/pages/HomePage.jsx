import { useEffect, useState } from 'react';
import api from '../api';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [page, setPage] = useState(1);
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState(false);

  useEffect(() => {
    api
      .get('/genres')
      .then((res) => setGenres(res.data))
      .catch(() => setGenresError(true));
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenre = (e) => {
    setGenreId(e.target.value);
    setPage(1);
  };

  const handleSort = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} />
        </div>
        <select
          aria-label="Filter by genre"
          className="rounded border px-3 py-2"
          value={genreId}
          onChange={handleGenre}
          disabled={genresError}
        >
          <option value="">
            {genresError ? 'Genres unavailable' : 'All genres'}
          </option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort books"
          className="rounded border px-3 py-2"
          value={sortBy}
          onChange={handleSort}
        >
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
        </select>
      </div>
      <BookGrid
        search={search}
        genreId={genreId}
        sortBy={sortBy}
        page={page}
        onPageChange={setPage}
      />
    </div>
  );
}

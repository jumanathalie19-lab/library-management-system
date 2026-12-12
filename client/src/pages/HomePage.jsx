import { useState } from 'react';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [page, setPage] = useState(1);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenre = (value) => {
    setGenreId(value);
    setPage(1);
  };

  const handleSort = (value) => {
    setSortBy(value);
    setPage(1);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} />
        </div>
        <GenreFilter value={genreId} onChange={handleGenre} />
        <select
          className="rounded border px-3 py-2"
          value={sortBy}
          onChange={(e) => handleSort(e.target.value)}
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

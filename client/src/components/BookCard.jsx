import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();
  const inList = readingList.some((b) => b.id === book.id);

  const toggle = () =>
    dispatch(
      inList
        ? { type: 'REMOVE_BOOK', payload: book.id }
        : {
            type: 'ADD_BOOK',
            payload: { id: book.id, title: book.title, author: book.author },
          },
    );

  return (
    <div className="rounded border bg-white p-4 shadow-sm hover:shadow-md">
      <Link to={`/books/${book.id}`} className="block">
        <h3 className="font-semibold">{book.title}</h3>
        <p className="text-sm text-gray-600">by {book.author}</p>
        <p className="mt-2 text-xs text-gray-500">{book.genre?.name}</p>
        <p
          className={`mt-2 text-xs font-medium ${
            book.availableCopies > 0 ? 'text-green-700' : 'text-red-700'
          }`}
        >
          {book.availableCopies > 0
            ? `${book.availableCopies} available`
            : 'Unavailable'}
        </p>
      </Link>
      <button
        onClick={toggle}
        className="mt-3 rounded border px-2 py-1 text-xs hover:bg-gray-100"
      >
        {inList ? 'Remove from list' : 'Add to reading list'}
      </button>
    </div>
  );
}

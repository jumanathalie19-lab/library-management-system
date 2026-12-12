import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { readingList } = useReadingList();
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4">
        <Link to="/" className="mr-auto text-xl font-bold">
          Library Catalog
        </Link>
        <Link to="/reading-list" className="text-sm hover:underline">
          Reading List
          <span className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
            {readingList.length}
          </span>
        </Link>
        <Link to="/book-space" className="text-sm hover:underline">
          Book a Space
        </Link>
        {token ? (
          <button onClick={handleLogout} className="text-sm hover:underline">
            Log out
          </button>
        ) : (
          <>
            <Link to="/login" className="text-sm hover:underline">
              Log in
            </Link>
            <Link to="/register" className="text-sm hover:underline">
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

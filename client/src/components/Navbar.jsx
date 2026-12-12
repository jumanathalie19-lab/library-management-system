import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { readingList } = useReadingList();
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const link = 'text-sm hover:underline';

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-4">
        <Link to="/" className="mr-auto text-xl font-bold">
          Library Catalog
        </Link>
        <Link to="/reading-list" className={link}>
          Reading List
          <span className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
            {readingList.length}
          </span>
        </Link>
        <Link to="/book-space" className={link}>Book a Space</Link>
        {token && <Link to="/my-requests" className={link}>My Activity</Link>}
        {role === 'LIBRARIAN' && (
          <>
            <Link to="/admin/borrow-requests" className={link}>Admin: Requests</Link>
            <Link to="/admin/bookings" className={link}>Admin: Bookings</Link>
          </>
        )}
        {token ? (
          <button onClick={handleLogout} className={link}>Log out</button>
        ) : (
          <>
            <Link to="/login" className={link}>Log in</Link>
            <Link to="/register" className={link}>Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}

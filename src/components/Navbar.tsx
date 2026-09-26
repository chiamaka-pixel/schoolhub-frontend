import { Link, useNavigate } from 'react-router-dom';
import useCurrentUser from '../hooks/useCurrentUser';

function Navbar() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center">
      <Link to="/dashboard" className="text-lg font-semibold text-gray-800">
        SchoolHub
      </Link>
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-gray-500">
            {user.username} ({user.role})
          </span>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-red-600 transition"
        >
          Log Out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
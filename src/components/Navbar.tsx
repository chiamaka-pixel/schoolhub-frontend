import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, Calendar, Home, Users, BookOpen, LayoutDashboard } from 'lucide-react';
import useCurrentUser from '../hooks/useCurrentUser';

function Navbar() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  const navLinks = user ? [
    ...(user.role === 'super_admin' ? [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/students', label: 'Students', icon: Users },
      { to: '/teachers', label: 'Teachers', icon: BookOpen },
    ] : []),
    ...(user.role === 'school_admin' ? [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/timetable', label: 'Timetable', icon: Calendar },
    ] : []),
    ...(user.role === 'teacher' ? [
      { to: '/teacher-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/timetable', label: 'Timetable', icon: Calendar },
    ] : []),
    ...(user.role === 'student' ? [
      { to: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/timetable', label: 'Timetable', icon: Calendar },
    ] : []),
    ...(user.role === 'parent' ? [
      { to: '/parent-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/timetable', label: 'Timetable', icon: Calendar },
    ] : []),
  ] : [];

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-purple-100 px-6 py-3 flex justify-between items-center sticky top-0 z-20">
      <Link to="/dashboard" className="flex items-center gap-2">
        {user?.school_logo ? (
          <img
            src={user.school_logo}
            alt={user.school_name || 'School logo'}
            className="w-7 h-7 rounded-lg object-cover"
          />
        ) : (
          <div className="bg-purple-600 p-1.5 rounded-lg">
            <GraduationCap className="text-white" size={18} />
          </div>
        )}
        <span className="text-lg font-semibold text-gray-800">SchoolHub</span>
      </Link>
      <div className="flex items-center gap-4">
        {user && (
          <>
            <div className="hidden md:flex items-center gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-purple-600 transition"
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}
            </div>
            <span className="text-sm text-gray-500">
              {user.username}{' '}
              <span className="text-purple-600 font-medium">({user.role})</span>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-50 hover:text-red-600 transition"
            >
              <LogOut size={16} />
              Log Out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
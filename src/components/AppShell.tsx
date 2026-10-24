import type { ComponentType, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, Calendar, LayoutDashboard, LogOut, Search, Users } from 'lucide-react';
import useCurrentUser from '../hooks/useCurrentUser';

type Icon = ComponentType<{ size?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean }>;

interface NavItem {
  to: string;
  label: string;
  icon: Icon;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/teachers': 'Teachers',
  '/timetable': 'Timetable',
  '/parent-dashboard': 'Parent Dashboard',
  '/teacher-dashboard': 'Teacher Dashboard',
  '/student-dashboard': 'Student Dashboard',
};

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  school_admin: 'School Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
};

function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCurrentUser();

  const title =
    pageTitles[location.pathname] ?? (location.pathname.startsWith('/schools/') ? 'School' : 'Dashboard');

  const homeTo =
    user?.role === 'teacher'
      ? '/teacher-dashboard'
      : user?.role === 'student'
        ? '/student-dashboard'
        : user?.role === 'parent'
          ? '/parent-dashboard'
          : '/dashboard';

  const groups: { title: string; items: NavItem[] }[] = [
    { title: 'Overview', items: [{ to: homeTo, label: 'Dashboard', icon: LayoutDashboard }] },
    {
      title: 'Academics',
      items: [
        ...(user?.role === 'super_admin'
          ? [
              { to: '/students', label: 'Students', icon: Users },
              { to: '/teachers', label: 'Teachers', icon: BookOpen },
            ]
          : []),
        { to: '/timetable', label: 'Timetable', icon: Calendar },
      ],
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  const initials = (user?.username?.slice(0, 2) || 'AH').toUpperCase();

  return (
    <div className="flex min-h-screen flex-wrap bg-paper font-sans text-tx">
      <aside className="flex w-full shrink-0 flex-col gap-5 bg-ink p-[22px] px-3.5 text-white lg:w-[248px]">
        <div className="flex items-center gap-3 px-2">
          <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-btn bg-red font-display text-xl font-bold text-white">
            S
          </span>
          <span className="min-w-0">
            <span className="block font-display text-[19px] font-bold leading-tight">SchoolHub</span>
            <span className="block truncate text-[12.5px] text-ink-mute">
              {user?.school_name || 'Sunrise Academy'}
            </span>
          </span>
        </div>

        <div className="w-auto lg:w-full">
          <p className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
            Overview
          </p>
          <div className="flex flex-row flex-wrap gap-0.5 lg:flex-col">
            {groups[0].items.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-auto min-h-[44px] items-center gap-3 rounded-btn px-3 text-left font-medium transition-colors lg:w-full ${
                    active
                      ? 'bg-red font-semibold text-white'
                      : 'text-[#d4cfc9] hover:bg-ink-2 hover:text-white'
                  }`}
                >
                  <item.icon size={20} strokeWidth={1.8} aria-hidden />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="w-auto lg:w-full">
          <p className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
            Academics
          </p>
          <div className="flex flex-row flex-wrap gap-0.5 lg:flex-col">
            {groups[1].items.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-auto min-h-[44px] items-center gap-3 rounded-btn px-3 text-left font-medium transition-colors lg:w-full ${
                    active
                      ? 'bg-red font-semibold text-white'
                      : 'text-[#d4cfc9] hover:bg-ink-2 hover:text-white'
                  }`}
                >
                  <item.icon size={20} strokeWidth={1.8} aria-hidden />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <span className="hidden grow lg:block" />

        <div className="rounded-panel border border-ink-3 bg-ink-2 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-mute">First term</p>
          <p className="mb-2.5 mt-1.5 font-display text-[22px] font-bold leading-tight">Week 6 of 13</p>
          <div className="h-1.5 rounded-full bg-ink-3">
            <div className="h-1.5 w-[46%] rounded-full bg-red" />
          </div>
          <p className="mt-2 text-[12.5px] text-ink-mute">Exams begin in 7 weeks</p>
        </div>

        <div className="flex items-center gap-2.5 px-1.5">
          <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-red text-[13px] font-semibold">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user?.username}</span>
            <span className="block text-[12.5px] text-ink-mute">
              {user?.role ? roleLabels[user.role] ?? user.role : ''}
            </span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-btn text-ink-mute transition-colors hover:bg-ink-2 hover:text-white"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col gap-5 basis-[560px] flex-1 p-[18px] lg:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div>
            <h2 className="text-[26px]">{title}</h2>
            <p className="text-[13.5px] text-muted">
              {user?.school_name || 'Sunrise Academy'} · First Term 2026/2027
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 sm:w-[240px]">
              <Search
                size={18}
                strokeWidth={1.8}
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                placeholder="Search students or invoices"
                aria-label="Search students or invoices"
                className="min-h-[44px] w-full rounded-btn border border-line bg-white pl-[42px] pr-3.5"
              />
            </div>
            <button
              type="button"
              aria-label="Notifications, 3 new"
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-btn border border-line bg-white transition-colors hover:border-ink"
            >
              <Bell size={20} strokeWidth={1.8} aria-hidden />
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red px-[5px] text-[11.5px] font-bold text-white">
                3
              </span>
            </button>
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}

export default AppShell;

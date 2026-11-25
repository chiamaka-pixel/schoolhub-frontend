import { useEffect, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Building2, Calendar, ChevronDown, LayoutDashboard, LogOut,
  Menu, Receipt, Search, Users, UserSquare, X,
}
 from 'lucide-react';
import { Clock } from 'lucide-react';
import useCurrentUser from '../hooks/useCurrentUser';

type Icon = ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;

interface SubNavItem {
  to: string;
  label: string;
  icon: Icon;
}

interface NavItem {
  to?: string;
  label: string;
  icon: Icon;
  children?: SubNavItem[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/teachers': 'Teachers',
  '/timetable': 'Timetable',
  '/fees': 'Fees',
  '/teaching': 'Teaching',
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

function homeTo(role?: string) {
  if (role === 'teacher') return '/teacher-dashboard';
  if (role === 'student') return '/student-dashboard';
  if (role === 'parent') return '/parent-dashboard';
  return '/dashboard';
}

function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const [peopleOpen, setPeopleOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close the phone menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const role = user?.role;
  const schoolHref = user?.school_id ? `/schools/${user.school_id}` : '/dashboard';

  const sections: NavSection[] = [];
  sections.push({ title: 'Overview', items: [{ to: homeTo(role), label: 'Dashboard', icon: LayoutDashboard }] });

  if (role === 'super_admin') {
    sections.push({
      title: 'Academics',
      items: [
        {
          label: 'People',
          icon: Users,
          children: [
            { to: '/students', label: 'Students', icon: Users },
            { to: '/teachers', label: 'Teachers', icon: UserSquare },
          ],
        },
        { to: '/timetable', label: 'Timetable', icon: Calendar },
        { to: '/fees', label: 'Fees', icon: Receipt },
      ],
    });
  } else if (role === 'school_admin') {
    const academics: NavItem[] = [
      { to: schoolHref, label: 'My school', icon: Building2 },
      { to: '/fees', label: 'Fees', icon: Receipt },
      { to: '/timetable', label: 'Timetable', icon: Calendar },
    ];
    sections.push({ title: 'Academics', items: academics });
  } else {
    // teacher, student and parent see only their own pages
    if (role === 'teacher') {
      sections.push({
        title: 'Academics',
        items: [
          { to: '/teaching', label: 'Teaching', icon: Clock },
          { to: '/timetable', label: 'Timetable', icon: Calendar },
        ],
      });
    }
  }

  // Top tab bar only if every tab leads to a real page
  const topTabs: { to: string; label: string }[] = [];
  if (role === 'super_admin') {
    topTabs.push(
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/students', label: 'Students' },
      { to: '/teachers', label: 'Teachers' },
      { to: '/timetable', label: 'Timetable' }
    );
  } else if (role === 'school_admin') {
    topTabs.push({ to: '/dashboard', label: 'Dashboard' });
    if (user?.school_id) topTabs.push({ to: `/schools/${user.school_id}`, label: 'My school' });
    topTabs.push({ to: '/timetable', label: 'Timetable' });
  } else if (role === 'teacher') {
    topTabs.push(
      { to: '/teacher-dashboard', label: 'Dashboard' },
      { to: '/teaching', label: 'Teaching' },
      { to: '/timetable', label: 'Timetable' }
    );
  }

  const title =
    pageTitles[location.pathname] ?? (location.pathname.startsWith('/schools/') ? 'School' : 'Dashboard');

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  const initials = (user?.username?.slice(0, 2) || 'AH').toUpperCase();

  const isActive = (to: string) =>
    location.pathname === to || (to.startsWith('/schools/') && location.pathname.startsWith('/schools/'));

  const navLinkClass = (active: boolean) =>
    `flex w-full min-h-[44px] items-center gap-3 rounded-btn px-3 text-left font-medium transition-colors ${
      active ? 'bg-red font-semibold text-white' : 'text-[#d4cfc9] hover:bg-ink-2 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen flex-wrap bg-paper font-sans text-tx">
      {/* Phone top bar (hidden on large screens) */}
      <header className="flex w-full items-center justify-between bg-ink px-3.5 py-2 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-btn bg-red font-display text-lg font-bold text-white">
            S
          </span>
          <span className="font-display text-[18px] font-bold leading-tight">SchoolHub</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="grid h-11 w-11 place-items-center rounded-btn text-white transition-colors hover:bg-ink-2"
        >
          <Menu size={22} strokeWidth={1.8} aria-hidden />
        </button>
      </header>

      {/* Dim background behind the phone menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] max-w-[85vw] shrink-0 flex-col gap-5 overflow-y-auto bg-ink p-[22px] px-3.5 text-white transition-transform duration-200 lg:static lg:z-auto lg:w-[248px] lg:translate-x-0 lg:overflow-visible ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-2">
          <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-btn bg-red font-display text-xl font-bold text-white">
            S
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[19px] font-bold leading-tight">SchoolHub</span>
            <span className="block truncate text-[12.5px] text-ink-mute">
              {user?.school_name || 'Sunrise Academy'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-btn text-ink-mute transition-colors hover:bg-ink-2 hover:text-white lg:hidden"
          >
            <X size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </div>

        {sections.map((section) => (
          <div key={section.title} className="w-full">
            <p className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-mute">
              {section.title}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                if (item.children) {
                  return (
                    <div key={item.label} className="w-full">
                      <button
                        type="button"
                        onClick={() => setPeopleOpen((v) => !v)}
                        aria-expanded={peopleOpen}
                        className="flex w-full min-h-[44px] items-center gap-3 rounded-btn px-3 text-left font-medium text-[#d4cfc9] transition-colors hover:bg-ink-2 hover:text-white"
                      >
                        {item.icon && <item.icon size={20} strokeWidth={1.8} aria-hidden />}
                        <span className="flex-1">{item.label}</span>
                        <ChevronDown
                          size={17}
                          strokeWidth={1.8}
                          aria-hidden
                          className={`transition-transform duration-150 ${peopleOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {peopleOpen && (
                        <div className="ml-[26px] flex flex-col border-l border-ink-3">
                          {item.children.map((child) => {
                            const active = isActive(child.to);
                            return (
                              <Link
                                key={child.label}
                                to={child.to}
                                aria-current={active ? 'page' : undefined}
                                className={`${navLinkClass(active)} pl-3`}
                              >
                                <child.icon size={18} strokeWidth={1.8} aria-hidden />
                                <span>{child.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
                const active = isActive(item.to!);
                return (
                  <Link
                    key={item.label}
                    to={item.to!}
                    aria-current={active ? 'page' : undefined}
                    className={navLinkClass(active)}
                  >
                    {item.icon && <item.icon size={20} strokeWidth={1.8} aria-hidden />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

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
              {role ? roleLabels[role] ?? role : ''}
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
                placeholder="Search the school"
                aria-label="Search the school"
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

        {topTabs.length >= 2 && (
          <nav aria-label="Main" className="-mb-1 flex gap-1 overflow-x-auto border-b border-line">
            {topTabs.map((tab) => {
              const active = isActive(tab.to);
              return (
                <Link
                  key={tab.label}
                  to={tab.to}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] whitespace-nowrap border-b-2 px-3.5 pt-1 pb-2 text-[14px] font-medium transition-colors duration-150 ${
                    active
                      ? 'border-red text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        )}

        {children}
      </main>
    </div>
  );
}

export default AppShell;
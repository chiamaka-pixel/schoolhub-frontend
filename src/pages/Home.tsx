import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';

const features = [
  {
    Icon: ClipboardList,
    title: 'Results and report cards',
    text: 'Teachers enter scores once. Totals, grades and class positions are worked out for you, ready to print.',
  },
  {
    Icon: CalendarCheck,
    title: 'Attendance in seconds',
    text: 'Everyone starts as present. Tap only the students who are absent or late, then save.',
  },
  {
    Icon: Bell,
    title: 'Parents stay in the loop',
    text: 'When a child is marked absent or late, the parent gets a notification straight away.',
  },
  {
    Icon: BookOpen,
    title: 'Timetable and lessons',
    text: 'Teachers see their classes and lessons for today and log what they taught.',
  },
  {
    Icon: Wallet,
    title: 'School fees',
    text: 'Invoices and payment status for every child, in one clear place for parents and admins.',
  },
  {
    Icon: ShieldCheck,
    title: 'Every school kept private',
    text: 'Each school only ever sees its own data. Teachers only reach the classes they teach.',
  },
];

const roles = [
  { Icon: ShieldCheck, name: 'School admins', text: 'Set up classes, teachers, students and fees. See the whole school at a glance.' },
  { Icon: GraduationCap, name: 'Teachers', text: 'Take attendance, enter results and log lessons for the classes you teach.' },
  { Icon: Users, name: 'Parents', text: 'See attendance, results and fees for your children, and get alerts when it matters.' },
  { Icon: BookOpen, name: 'Students', text: 'Check your results, your attendance and your progress any time.' },
];

const steps = [
  { n: '1', title: 'Register your school', text: 'Create your school account in a few minutes.' },
  { n: '2', title: 'Add your people', text: 'Add classes, teachers, students and link parents to their children.' },
  { n: '3', title: 'Start running it', text: 'Take attendance, enter results and keep parents informed.' },
];

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-btn bg-red font-display text-[18px] font-bold text-white">
        S
      </span>
      <span className="font-display text-[20px] font-bold tracking-tight">SchoolHub</span>
    </span>
  );
}

function Home() {
  const primaryBtn =
    'inline-flex min-h-[48px] items-center justify-center rounded-btn bg-red px-6 text-[15px] font-semibold text-white transition-colors hover:bg-red-dark';
  const outlineBtn =
    'inline-flex min-h-[48px] items-center justify-center rounded-btn border border-ink px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white';

  return (
    <div className="min-h-screen bg-white text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="SchoolHub home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-[14.5px] font-semibold text-muted md:flex">
            <a href="#features" className="transition-colors hover:text-red">Features</a>
            <a href="#roles" className="transition-colors hover:text-red">Who it&apos;s for</a>
            <a href="#how" className="transition-colors hover:text-red">How it works</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center px-3 text-[14.5px] font-semibold transition-colors hover:text-red"
            >
              Log in
            </Link>
            <Link
              to="/register-school"
              className="inline-flex min-h-[44px] items-center justify-center rounded-btn bg-red px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-red-dark"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e9e5df] px-3 py-1 text-[12.5px] font-semibold">
            <span className="h-2 w-2 rounded-full bg-red" aria-hidden />
            Built for schools in Nigeria
          </span>
          <h1 className="font-display text-[40px] font-bold leading-[1.05] tracking-tight sm:text-[56px]">
            Run your whole school from <span className="text-red">one place.</span>
          </h1>
          <p className="max-w-[520px] text-[17px] leading-relaxed text-muted">
            Results, attendance, timetables and fees, all in one simple system. Teachers save hours every week, and
            parents always know how their child is doing.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/register-school" className={primaryBtn}>
              Register your school
            </Link>
            <Link to="/login" className={outlineBtn}>
              Log in
            </Link>
          </div>
          <p className="text-[13.5px] text-muted">Works on any phone, tablet or computer.</p>
        </div>

        <div className="rounded-hero border border-line bg-white p-5 shadow-sm sm:p-6" aria-hidden>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">My teaching</p>
            <span className="rounded-full bg-[#e9e5df] px-2.5 py-[3px] text-[12.5px] font-semibold">First Term</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="flex min-h-[92px] flex-col justify-between rounded-card border border-red bg-red p-3 text-white">
              <GraduationCap size={18} strokeWidth={1.8} />
              <span>
                <span className="block text-[26px] font-bold leading-none">2</span>
                <span className="mt-1 block text-[12px] font-semibold">My classes</span>
              </span>
            </div>
            <div className="flex min-h-[92px] flex-col justify-between rounded-card border border-line bg-white p-3">
              <BookOpen size={18} strokeWidth={1.8} className="text-muted" />
              <span>
                <span className="block text-[26px] font-bold leading-none">3</span>
                <span className="mt-1 block text-[12px] font-semibold text-muted">My subjects</span>
              </span>
            </div>
            <div className="flex min-h-[92px] flex-col justify-between rounded-card border border-line bg-white p-3">
              <Users size={18} strokeWidth={1.8} className="text-muted" />
              <span>
                <span className="block text-[26px] font-bold leading-none">48</span>
                <span className="mt-1 block text-[12px] font-semibold text-muted">My students</span>
              </span>
            </div>
          </div>
          <div className="mt-4 flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-line py-3">
              <span>
                <span className="block text-[14.5px] font-semibold">JSS 1 A</span>
                <span className="block text-[12.5px] text-muted">24 students &middot; Mathematics</span>
              </span>
              <span className="rounded-btn bg-red px-3 py-2 text-[12.5px] font-semibold text-white">Take attendance</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <span>
                <span className="block text-[14.5px] font-semibold">JSS 2 B</span>
                <span className="block text-[12.5px] text-muted">24 students &middot; Mathematics</span>
              </span>
              <span className="rounded-btn border border-line px-3 py-2 text-[12.5px] font-semibold">Enter results</span>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3 rounded-card border border-line p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-btn bg-red text-white">
              <Bell size={16} strokeWidth={1.8} />
            </span>
            <span className="text-[13px]">
              <span className="block font-semibold">Parent alert sent</span>
              <span className="block text-muted">Ada was marked absent today</span>
            </span>
          </div>
        </div>
      </section>

      <section id="features" className="bg-[#f6f3ee] py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-red">What it does</p>
          <h2 className="mt-2 max-w-[640px] font-display text-[30px] font-bold leading-tight sm:text-[40px]">
            Everything your school does every day, made simple.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ Icon, title, text }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 transition-colors duration-150 hover:border-red"
              >
                <span className="grid h-11 w-11 place-items-center rounded-btn bg-ink text-white">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <h3 className="text-[17px] font-semibold">{title}</h3>
                <p className="text-[14.5px] leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-red">Who it&apos;s for</p>
        <h2 className="mt-2 max-w-[640px] font-display text-[30px] font-bold leading-tight sm:text-[40px]">
          One system, the right view for everyone.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map(({ Icon, name, text }) => (
            <div key={name} className="flex flex-col gap-3 rounded-card border border-line p-5">
              <Icon size={22} strokeWidth={1.8} className="text-red" />
              <h3 className="text-[17px] font-semibold">{name}</h3>
              <p className="text-[14.5px] leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="bg-ink py-14 text-white md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#ff8a94]">How it works</p>
          <h2 className="mt-2 font-display text-[30px] font-bold leading-tight sm:text-[40px]">
            Up and running in three steps.
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="flex flex-col gap-3 rounded-card border border-white/15 p-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-red font-display text-[18px] font-bold">
                  {s.n}
                </span>
                <h3 className="text-[17px] font-semibold">{s.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-white/70">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-col items-start gap-5 rounded-hero bg-red p-8 text-white sm:p-12">
          <h2 className="max-w-[560px] font-display text-[30px] font-bold leading-tight sm:text-[40px]">
            Ready to bring your school together?
          </h2>
          <p className="max-w-[520px] text-[16px] text-[#ffe3e6]">
            Register your school today, or log in if you already have an account.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register-school"
              className="inline-flex min-h-[48px] items-center justify-center rounded-btn bg-white px-6 text-[15px] font-semibold text-red transition-colors hover:bg-ink hover:text-white"
            >
              Register your school
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-[48px] items-center justify-center rounded-btn border border-white px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-red"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-[13.5px] text-muted sm:flex-row sm:items-center sm:px-6">
          <Logo />
          <p>&copy; {new Date().getFullYear()} SchoolHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
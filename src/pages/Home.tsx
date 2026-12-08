import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  ClipboardList,
  GraduationCap,
  Lock,
  Menu,
  Quote,
  Receipt,
  ShieldCheck,
  Smartphone,
  UserCog,
  Users,
  X,
} from 'lucide-react';

const SLIDES = [
  {
    src: '/images/hero-1.jpg',
    alt: 'Nigerian students seated in a classroom with a student raising her hand to answer a question',
    pos: '62% 20%',
  },
  {
    src: '/images/hero-2.jpg',
    alt: 'Young Nigerian school children wearing blue school uniforms seated at wooden classroom desks',
    pos: '50% 26%',
  },
  {
    src: '/images/hero-3.jpg',
    alt: 'Back to school chalkboard surrounded by pencils, chalk, ruler and classroom stationery',
    pos: '50% 50%',
  },
];

const css = `
html { scroll-behavior: smooth; }
.sh-home { font-family: 'Inter', sans-serif; }
.sh-display { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; }
@keyframes shFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
.sh-float { animation: shFloat 6s ease-in-out infinite; }
.sh-float-delayed { animation: shFloat 6s ease-in-out 2s infinite; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .sh-float, .sh-float-delayed { animation: none; }
}
`;

const btnPrimary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D7263D] px-7 py-3 text-[15px] font-semibold text-white shadow-lg transition-colors duration-200 hover:bg-[#BD0A2E] active:scale-95';
const btnOnDark =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/80 bg-black/25 px-7 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/15 active:scale-95';
const cardHover =
  'transition-all duration-200 hover:-translate-y-1 hover:border-[#D7263D] hover:shadow-md';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.2em] text-[#D7263D]';
const h2Class =
  'sh-display text-[30px] font-bold leading-[36px] tracking-[-0.5px] text-balance lg:text-[48px] lg:leading-[56px] lg:tracking-[-1px]';
const pageX = 'mx-auto w-full max-w-[1280px] px-5 lg:px-16';

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    let io: IntersectionObserver | undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduced || typeof IntersectionObserver === 'undefined') {
      setShown(true);
    } else {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setShown(true);
              io?.disconnect();
            }
          });
        },
        { threshold: 0.12 },
      );
      io.observe(el);
    }
    return () => io?.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`h-full transition-all duration-500 ease-out ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span
        className="sh-display grid h-10 w-10 place-items-center rounded-xl bg-[#D7263D] text-[22px] font-extrabold text-white shadow-sm"
        aria-hidden="true"
      >
        S
      </span>
      <span className={`sh-display text-[20px] font-bold tracking-tight ${dark ? 'text-white' : 'text-[#111111]'}`}>
        SchoolHub
      </span>
    </span>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState(0);
  const paused = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const id = 'sh-home-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = paused ? undefined : window.setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), 7000);
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [paused, current]);

  const goTo = (index: number) => setCurrent((index + SLIDES.length) % SLIDES.length);
  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#who-its-for', label: "Who it's for" },
    { href: '#how-it-works', label: 'How it works' },
  ];

  const roles = [
    { Icon: UserCog, name: 'School administrators', text: 'Oversee school operations, staff and academic records.' },
    { Icon: BookOpen, name: 'Teachers', text: 'Manage attendance, results and classroom activities.' },
    { Icon: Users, name: 'Parents', text: "Stay informed about your child's school activities and progress." },
    { Icon: GraduationCap, name: 'Students', text: 'Access results, timetables and important school updates.' },
  ];

  const steps = [
    { n: '01', title: 'Register your school', text: "Create your school's SchoolHub account." },
    { n: '02', title: 'Set up your school', text: 'Add classes, teachers, students and relevant school information.' },
    { n: '03', title: 'Start managing', text: 'Bring attendance, results, timetables and fees together.' },
  ];

  const footerLinks = [
    { href: '#features', label: 'Features' },
    { href: '#who-its-for', label: "Who it's for" },
    { href: '#how-it-works', label: 'How it works' },
  ];

  return (
    <div className="sh-home min-h-screen bg-white text-[#111111] antialiased selection:bg-[#D7263D] selection:text-white">
      <style>{css}</style>

      {/* Navigation */}
      <header
        className={`sticky top-0 z-50 border-b border-[#E5E0DA] bg-white/95 backdrop-blur transition-shadow duration-200 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className={`${pageX} flex h-[72px] items-center justify-between gap-6 lg:h-[84px]`}>
          <Link to="/" aria-label="SchoolHub home" className="rounded-md" onClick={closeMenu}>
            <Logo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-10 lg:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[15px] font-semibold transition-colors duration-200 hover:text-[#D7263D]"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 lg:gap-6">
            <Link
              to="/login"
              className="hidden rounded-md px-2 py-1 text-[15px] font-semibold transition-colors duration-200 hover:text-[#D7263D] sm:inline-flex"
            >
              Log in
            </Link>
            <Link
              to="/register-school"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D7263D] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#BD0A2E] sm:px-6 sm:text-[15px]"
            >
              <span className="hidden sm:inline">Register your school</span>
              <span className="sm:hidden">Register</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#E5E0DA] lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-[#E5E0DA] bg-white lg:hidden">
            <div className={`${pageX} flex flex-col py-2`}>
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={closeMenu}
                  className="flex min-h-[48px] items-center border-b border-[#E5E0DA] text-[16px] font-semibold"
                >
                  {l.label}
                </a>
              ))}
              <Link to="/login" onClick={closeMenu} className="flex min-h-[48px] items-center text-[16px] font-semibold">
                Log in
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero carousel */}
        <section
          aria-label="SchoolHub overview"
          className="relative flex min-h-[680px] w-full items-center overflow-hidden bg-[#111111] lg:min-h-[760px]"
        >
          <div className="absolute inset-0 z-0" aria-hidden="true">
            {SLIDES.map((s, i) => (
              <div
                key={s.src}
                className={`absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${
                  i === current ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img src={s.src} alt={s.alt} className="h-full w-full object-cover" style={{ objectPosition: s.pos }} />
              </div>
            ))}
            <div className="absolute inset-0 bg-black/70 lg:hidden" />
            <div className="absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-black via-black/95 to-transparent lg:block" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/50 to-transparent" />
          </div>

          <div className={`${pageX} relative z-10 grid grid-cols-1 items-center gap-10 pb-28 pt-12 lg:grid-cols-12 lg:pt-16`}>
            <div className="flex flex-col gap-6 lg:col-span-7">
              <h1 className="sh-display text-[34px] font-extrabold leading-[40px] tracking-[-0.75px] text-white text-balance sm:text-[52px] sm:leading-[58px] lg:text-[76px] lg:leading-[82px] lg:tracking-[-1.5px]">
                Run your whole school from <span className="text-[#D7263D]">one place.</span>
              </h1>
              <p className="max-w-xl text-[17px] leading-[28px] text-white text-pretty lg:text-[18px]">
                Manage results, attendance, timetables and school fees from one platform, while keeping parents
                connected to their children&apos;s education.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link to="/register-school" className={btnPrimary}>
                  Register your school
                  <ArrowRight size={20} strokeWidth={2} aria-hidden />
                </Link>
                <Link to="/login" className={btnOnDark}>
                  Log in
                </Link>
              </div>
              <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-2 text-white">
                <li className="flex items-center gap-2 text-[14px]">
                  <Users size={20} className="text-[#D7263D]" aria-hidden /> Role-based access
                </li>
                <li className="flex items-center gap-2 text-[14px]">
                  <Smartphone size={20} className="text-[#D7263D]" aria-hidden /> Works on any phone
                </li>
                <li className="flex items-center gap-2 text-[14px]">
                  <GraduationCap size={20} className="text-[#D7263D]" aria-hidden /> Built for Nigerian schools
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:self-end lg:pt-28">
              <div className="sh-float w-full max-w-[320px] rounded-2xl border border-[#E5E0DA] bg-white p-4 shadow-2xl lg:mr-8">
                <div className="flex items-start gap-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFEDEC] text-[#D7263D]">
                    <BellRing size={20} aria-hidden />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[#D7263D]">Parent alert</span>
                      <span className="text-[12px] font-semibold tabular-nums text-[#5F5E5B]">10:24 AM</span>
                    </div>
                    <p className="text-[14px] text-[#111111]">Ada was marked absent today.</p>
                  </div>
                </div>
              </div>

              <div className="sh-float-delayed w-full max-w-[320px] rounded-2xl border border-[#E5E0DA] bg-white p-4 shadow-2xl">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] font-semibold">Today&apos;s attendance</span>
                    <span className="text-[12px] font-semibold text-[#5F5E5B]">Preview</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="rounded-lg bg-[#F6F3EE] p-2.5">
                      <span className="block text-[12px] font-semibold text-[#5F5E5B]">Present</span>
                      <span className="sh-display text-[18px] font-semibold tabular-nums">
                        228 <span className="text-[14px] font-normal text-[#5F5E5B]">&mdash; 92%</span>
                      </span>
                    </div>
                    <div className="rounded-lg bg-[#FFEDEC] p-2.5">
                      <span className="block text-[12px] font-semibold text-[#92001F]">Absent</span>
                      <span className="sh-display text-[18px] font-semibold tabular-nums text-[#92001F]">
                        20 <span className="text-[14px] font-normal">&mdash; 8%</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`${pageX} absolute bottom-6 left-0 right-0 z-20 flex items-center justify-between`}>
            <div className="flex items-center gap-2" role="group" aria-label="Hero slide indicators">
              {SLIDES.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  aria-label={`Show slide ${i + 1}`}
                  aria-current={i === current}
                  onClick={() => goTo(i)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    i === current ? 'w-8 bg-[#D7263D]' : 'w-2.5 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-y border-[#E5E0DA] bg-[#F6F3EE] py-6">
          <div className={`${pageX} flex items-center justify-center gap-4 text-center`}>
            <GraduationCap size={24} className="shrink-0 text-[#D7263D]" aria-hidden />
            <p className="text-[16px] font-semibold">Built for primary and secondary schools across Nigeria.</p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 bg-white py-16 lg:py-24">
          <div className={`${pageX} flex flex-col gap-8`}>
            <Reveal className="!h-auto">
              <div className="flex max-w-2xl flex-col gap-4">
                <span className={eyebrow}>Features</span>
                <h2 className={h2Class}>Everything you need to run a modern school.</h2>
                <p className="text-[17px] leading-[28px] text-[#5F5E5B] text-pretty">
                  Less paperwork, better communication and more time to focus on education.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 items-stretch gap-6 pt-2 md:grid-cols-12">
              <Reveal className="md:col-span-7">
                <article className={`flex h-full flex-col justify-between gap-6 rounded-2xl border border-[#E5E0DA] bg-[#F6F3EE] p-6 lg:p-8 ${cardHover}`}>
                  <div className="flex max-w-md flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <ClipboardList size={22} className="text-[#D7263D]" aria-hidden />
                      <h3 className="sh-display text-[20px] font-bold">Results and report cards</h3>
                    </div>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">
                      Record student scores, manage academic results and generate report cards.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 rounded-xl border border-[#E5E0DA] bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#E5E0DA] pb-2">
                      <span className="text-[13px] font-semibold">JSS 2A &middot; Mathematics</span>
                      <span className="text-[12px] font-semibold text-[#D7263D]">Term 2</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-[14px] sm:grid-cols-3">
                      <div className="flex items-center justify-between rounded-md bg-[#F6F3EE] px-3 py-2">
                        <span className="text-[#5F5E5B]">CA 1</span>
                        <span className="font-semibold tabular-nums">18/20</span>
                      </div>
                      <div className="flex items-center justify-between rounded-md bg-[#F6F3EE] px-3 py-2">
                        <span className="text-[#5F5E5B]">CA 2</span>
                        <span className="font-semibold tabular-nums">17/20</span>
                      </div>
                      <div className="flex items-center justify-between rounded-md bg-[#FFEDEC] px-3 py-2">
                        <span className="text-[#92001F]">Exam</span>
                        <span className="font-semibold tabular-nums text-[#92001F]">54/60</span>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={100} className="md:col-span-5">
                <article className={`flex h-full flex-col justify-between gap-6 rounded-2xl border border-[#E5E0DA] bg-white p-6 lg:p-8 ${cardHover}`}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarCheck size={22} className="text-[#D7263D]" aria-hidden />
                      <h3 className="sh-display text-[20px] font-bold">Attendance in seconds</h3>
                    </div>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">
                      Record daily attendance and monitor student attendance history.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 rounded-xl border border-[#E5E0DA] bg-[#F6F3EE] p-3">
                    <div className="flex items-center justify-between rounded-md border border-[#E5E0DA] bg-white px-3 py-2">
                      <span className="text-[14px]">Chinedu Okafor</span>
                      <span className="rounded-full bg-[#F6F3EE] px-2.5 py-0.5 text-[12px] font-semibold">Present</span>
                    </div>
                    <div className="flex items-center justify-between rounded-md border border-[#E5E0DA] bg-white px-3 py-2">
                      <span className="text-[14px]">Adaeze Nwosu</span>
                      <span className="rounded-full bg-[#FFEDEC] px-2.5 py-0.5 text-[12px] font-semibold text-[#92001F]">Absent</span>
                    </div>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={0} className="md:col-span-4">
                <article className={`flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#E5E0DA] bg-white p-6 lg:p-8 ${cardHover}`}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Bell size={22} className="text-[#D7263D]" aria-hidden />
                      <h3 className="sh-display text-[18px] font-semibold">Parent notifications</h3>
                    </div>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">
                      Keep parents informed about attendance, academic progress and important school updates.
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#E5E0DA] bg-[#F6F3EE] px-3.5 py-2.5">
                    <span className="text-[14px]">Term 2 report published</span>
                    <span className="text-[12px] font-semibold text-[#BD0A2E]">Sent</span>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={100} className="md:col-span-4">
                <article className={`flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#E5E0DA] bg-white p-6 lg:p-8 ${cardHover}`}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={22} className="text-[#D7263D]" aria-hidden />
                      <h3 className="sh-display text-[18px] font-semibold">Timetables and lessons</h3>
                    </div>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">
                      Organise class schedules, subjects and lesson activities.
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#E5E0DA] bg-[#F6F3EE] px-3.5 py-2.5">
                    <span className="text-[14px]">English Language &middot; 09:00</span>
                    <span className="text-[12px] font-semibold text-[#5F5E5B]">Room 4</span>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={200} className="md:col-span-4">
                <article className={`flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#E5E0DA] bg-white p-6 lg:p-8 ${cardHover}`}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Receipt size={22} className="text-[#D7263D]" aria-hidden />
                      <h3 className="sh-display text-[18px] font-semibold">School fees</h3>
                    </div>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">
                      Manage school fees, track payments and monitor outstanding balances.
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#E5E0DA] bg-[#F6F3EE] px-3.5 py-2.5">
                    <span className="text-[14px]">Term 2 tuition</span>
                    <span className="text-[12px] font-semibold text-[#BD0A2E]">Receipt logged</span>
                  </div>
                </article>
              </Reveal>

              <Reveal className="md:col-span-12">
                <article className="flex h-full flex-col justify-between gap-6 rounded-2xl bg-[#111111] px-6 py-6 text-white transition-shadow duration-200 hover:shadow-lg sm:flex-row sm:items-center lg:px-8">
                  <div className="flex items-center gap-5">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#D7263D]/30 bg-[#D7263D]/15 text-[#D7263D]">
                      <ShieldCheck size={24} aria-hidden />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="sh-display text-[20px] font-bold">Every school kept private</h3>
                      <p className="text-[16px] text-[#ADABA7]">
                        Keep each school&apos;s information separate with role-based access.
                      </p>
                    </div>
                  </div>
                  <span className="w-fit shrink-0 rounded-full border border-[#31302D] bg-[#1C1C19] px-3.5 py-1.5 text-[13px] font-semibold">
                    Role-based permissions
                  </span>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Product showcase */}
        <section className="relative overflow-hidden bg-[#F6F3EE] py-16 lg:py-24">
          <div className={`${pageX} grid grid-cols-1 items-center gap-10 lg:grid-cols-12`}>
            <Reveal className="lg:col-span-4 !h-auto">
              <div className="flex flex-col gap-6">
                <h2 className={h2Class}>Your entire school. One connected system.</h2>
                <p className="text-[17px] leading-[28px] text-[#5F5E5B] text-pretty">
                  From the classroom to the administration office, SchoolHub brings everyday school activities together in
                  one organised platform.
                </p>
                <ul className="flex flex-col gap-4 pt-1">
                  {[
                    'Manage academic and administrative activities.',
                    'Give users access based on their responsibilities.',
                    'Keep school information organised and accessible.',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#D7263D] text-white">
                        <Check size={14} strokeWidth={3} aria-hidden />
                      </span>
                      <span className="text-[16px] leading-[26px]">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={150} className="lg:col-span-8 !h-auto">
              <div className="relative">
                <div className="pointer-events-none absolute -right-6 -top-6 hidden h-40 w-40 rounded-full bg-[#D7263D]/15 sm:block" aria-hidden="true" />
                <div className="pointer-events-none absolute -bottom-6 -left-6 hidden h-28 w-28 rounded-2xl bg-[#D7263D] sm:block" aria-hidden="true" />

                <div
                  className="relative z-10 overflow-hidden rounded-3xl border border-[#E5E0DA] bg-white shadow-2xl"
                  aria-label="SchoolHub software interface preview"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#E5E0DA] bg-[#F6F3EE] px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-[#D7263D]" />
                      <span className="h-3 w-3 rounded-full bg-[#E5E0DA]" />
                      <span className="h-3 w-3 rounded-full bg-[#E5E0DA]" />
                    </div>
                    <div className="hidden items-center justify-center gap-2 rounded-full border border-[#E5E0DA] bg-white px-5 py-1 sm:flex sm:min-w-[220px]">
                      <Lock size={13} className="text-[#5F5E5B]" aria-hidden />
                      <span className="text-[12px] font-semibold text-[#5F5E5B]">Your school dashboard</span>
                    </div>
                    <span className="text-[12px] font-semibold text-[#5F5E5B]">Product preview</span>
                  </div>

                  <div className="flex flex-col gap-5 p-5 lg:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0DA] pb-4">
                      <div className="flex items-center gap-2">
                        <span className="sh-display grid h-7 w-7 place-items-center rounded-md bg-[#D7263D] text-[13px] font-bold text-white">S</span>
                        <span className="text-[16px] font-semibold">SchoolHub &mdash; Term Overview</span>
                      </div>
                      <span className="rounded-full bg-[#F6F3EE] px-3 py-1 text-[13px] font-semibold">
                        Academic Session 2026/2027
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#E5E0DA] bg-white p-4">
                        <span className="block text-[12px] font-semibold text-[#5F5E5B]">Enrolled students</span>
                        <span className="sh-display mt-1 block text-[24px] font-bold tabular-nums">486</span>
                      </div>
                      <div className="rounded-xl border border-[#E5E0DA] bg-white p-4">
                        <span className="block text-[12px] font-semibold text-[#5F5E5B]">Today&apos;s attendance</span>
                        <span className="sh-display mt-1 block text-[24px] font-bold tabular-nums">94%</span>
                      </div>
                      <div className="rounded-xl border border-[#D7263D]/25 bg-[#FFEDEC] p-4">
                        <span className="block text-[12px] font-semibold text-[#92001F]">Results submitted</span>
                        <span className="sh-display mt-1 block text-[24px] font-bold tabular-nums text-[#92001F]">18 / 20</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="flex flex-col gap-2 rounded-xl border border-[#E5E0DA] p-4 md:col-span-7">
                        <div className="flex items-center justify-between border-b border-[#E5E0DA] pb-2">
                          <span className="text-[16px] font-semibold">Class results &amp; attendance</span>
                          <span className="text-[12px] font-semibold text-[#D7263D]">JSS 2A</span>
                        </div>
                        {[
                          ['Chinedu Okafor', '86% avg'],
                          ['Amina Bello', '91% avg'],
                          ['Tolu Adeyemi', '79% avg'],
                        ].map(([n, a]) => (
                          <div key={n} className="flex items-center justify-between border-b border-[#E5E0DA]/60 py-2 last:border-b-0">
                            <span className="text-[14px]">{n}</span>
                            <span className="text-[13px] font-semibold tabular-nums">{a}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-2 rounded-xl border border-[#E5E0DA] bg-[#F6F3EE] p-4 md:col-span-5">
                        <span className="text-[16px] font-semibold">Recent activity</span>
                        {[
                          ['bg-[#D7263D]', 'Term 2 report cards ready for Primary 5.'],
                          ['bg-[#111111]', 'Parent attendance alerts sent at 10:24 AM.'],
                          ['bg-[#111111]', 'School fees receipt logged for SS 1.'],
                        ].map(([dot, t]) => (
                          <div key={t} className="flex items-center gap-2 pt-1">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
                            <p className="text-[14px] text-[#5F5E5B]">{t}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Who it's for */}
        <section id="who-its-for" className="scroll-mt-24 bg-white py-16 lg:py-24">
          <div className={`${pageX} flex flex-col gap-10`}>
            <Reveal className="!h-auto">
              <div className="flex max-w-2xl flex-col gap-4">
                <span className={eyebrow}>Who it&apos;s for</span>
                <h2 className={h2Class}>One platform. An entire school community.</h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map(({ Icon, name, text }, i) => (
                <Reveal key={name} delay={i * 100}>
                  <article className={`flex h-full flex-col gap-4 rounded-2xl border border-[#E5E0DA] bg-white p-6 lg:p-8 ${cardHover}`}>
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#FFEDEC] text-[#D7263D]">
                      <Icon size={24} aria-hidden />
                    </div>
                    <h3 className="sh-display text-[18px] font-semibold">{name}</h3>
                    <p className="text-[16px] leading-[26px] text-[#5F5E5B]">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-[#111111] py-16 text-white lg:py-24">
          <div className={`${pageX} flex flex-col gap-10`}>
            <Reveal className="!h-auto">
              <div className="flex flex-col gap-4">
                <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#ADABA7]">How it works</span>
                <h2 className={h2Class}>Getting started is simple.</h2>
              </div>
            </Reveal>

            <div className="relative grid grid-cols-1 gap-8 pt-2 md:grid-cols-3">
              <div className="absolute left-14 right-14 top-11 z-0 hidden h-px bg-[#D7263D]/40 md:block" aria-hidden="true" />
              {steps.map((s, i) => (
                <Reveal key={s.n} delay={i * 120}>
                  <div className="relative z-10 flex h-full flex-col gap-4 rounded-2xl border border-[#31302D] bg-[#1C1C19] p-6 lg:p-8">
                    <div className="sh-display grid h-14 w-14 place-items-center rounded-full bg-[#D7263D] text-[18px] font-bold tabular-nums text-white shadow-lg">
                      {s.n}
                    </div>
                    <h3 className="sh-display text-[20px] font-bold">{s.title}</h3>
                    <p className="text-[16px] leading-[26px] text-[#ADABA7]">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Statement */}
        <section className="bg-[#F6F3EE] py-16 lg:py-24">
          <div className={pageX}>
            <Reveal className="!h-auto">
              <div className="mx-auto flex max-w-4xl flex-col gap-6 rounded-3xl border border-[#E5E0DA] bg-white p-8 shadow-sm lg:p-12">
                <Quote size={44} className="text-[#D7263D]" aria-hidden />
                <blockquote className="sh-display text-[24px] font-bold leading-[30px] tracking-[-0.25px] text-balance lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.5px]">
                  &ldquo;Managing a school should be about supporting students and teachers, not spending hours organising
                  paperwork.&rdquo;
                </blockquote>
                <p className="text-[14px] text-[#5F5E5B]">The idea behind SchoolHub</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Call to action */}
        <section id="cta" className="relative scroll-mt-24 overflow-hidden bg-[#D7263D] py-16 text-white lg:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/15" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#BD0A2E]/60" aria-hidden="true" />
          <div className={`${pageX} relative z-10`}>
            <Reveal className="!h-auto">
              <div className="flex flex-col items-center gap-6 text-center">
                <h2 className={`${h2Class} max-w-2xl text-white`}>Ready to bring your school together?</h2>
                <p className="max-w-xl text-[17px] leading-[28px] text-white text-pretty">
                  Give your school a simpler way to manage everyday operations and keep everyone connected.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    to="/register-school"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-[15px] font-semibold text-[#D7263D] transition-colors duration-200 hover:bg-[#F6F3EE] active:scale-95"
                  >
                    Register your school
                    <ArrowRight size={20} strokeWidth={2} aria-hidden />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/80 px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/10 active:scale-95"
                  >
                    Log in
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#31302D] bg-[#111111] pb-8 pt-16 text-white">
        <div className={`${pageX} flex flex-col gap-8`}>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
            <div className="flex max-w-sm flex-col gap-4">
              <Link to="/" aria-label="SchoolHub home">
                <Logo dark />
              </Link>
              <p className="text-[14px] leading-[20px] text-[#ADABA7]">
                A multi-school management platform built for primary and secondary schools across Nigeria.
              </p>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-2">
              {footerLinks.map((l) => (
                <a key={l.href} href={l.href} className="text-[14px] text-[#ADABA7] transition-colors hover:text-white">
                  {l.label}
                </a>
              ))}
              <Link to="/register-school" className="text-[14px] text-[#ADABA7] transition-colors hover:text-white">
                Register your school
              </Link>
              <Link to="/login" className="text-[14px] text-[#ADABA7] transition-colors hover:text-white">
                Log in
              </Link>
            </nav>
          </div>
          <div className="border-t border-[#31302D] pt-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <p className="text-[14px] text-[#ADABA7]">&copy; {new Date().getFullYear()} SchoolHub. All rights reserved.</p>
              <Link to="/privacy" className="text-[14px] text-[#ADABA7] transition-colors hover:text-white">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
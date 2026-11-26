import type { ReactNode } from 'react';
import { CalendarRange, ClipboardList, Users } from 'lucide-react';

interface Feature {
  icon: typeof Users;
  text: string;
}

const features: Feature[] = [
  { icon: Users, text: 'Students, teachers and parents in one place' },
  { icon: CalendarRange, text: 'Timetables that stay current' },
  { icon: ClipboardList, text: 'Results and attendance, tracked' },
];

interface AuthSplitProps {
  children: ReactNode;
}

function AuthSplit({ children }: AuthSplitProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-tx lg:grid lg:grid-cols-2">
      {/* Slim black header on phones, full panel on larger screens */}
      <section className="relative overflow-hidden bg-ink text-white lg:flex lg:flex-col lg:justify-center lg:px-14 lg:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 top-1/2 h-[120px] w-[120px] -translate-y-1/2 rounded-full bg-red lg:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-1/2 hidden h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-red lg:block"
        />

        {/* Mobile header */}
        <div className="flex items-center gap-3 px-6 py-4 lg:hidden">
          <span className="grid h-[36px] w-[36px] place-items-center rounded-btn bg-red font-display text-lg font-bold text-white">S</span>
          <span className="flex flex-col">
            <span className="font-display text-[17px] font-bold leading-tight">SchoolHub</span>
            <span className="text-[12.5px] leading-tight text-[#c9c4be]">Run your school in one place.</span>
          </span>
        </div>

        {/* Desktop brand block */}
        <div className="relative hidden lg:block">
          <div className="flex items-center gap-3.5">
            <span className="grid h-[44px] w-[44px] place-items-center rounded-btn bg-red font-display text-[22px] font-bold text-white">S</span>
            <span className="font-display text-[26px] font-bold leading-none">SchoolHub</span>
          </div>

          <h1 className="mt-9 max-w-md font-display text-[40px] font-bold leading-[1.1] tracking-[-0.02em]">
            Run your school in one place.
          </h1>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#c9c4be]">
            People, classes, attendance and results, all managed from a single dashboard.
          </p>

          <ul className="mt-10 flex max-w-sm flex-col gap-4">
            {features.map((feature) => (
              <li key={feature.text} className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-btn border border-[#2a2a30] bg-[#18181b] text-white">
                  <feature.icon size={19} strokeWidth={1.8} aria-hidden />
                </span>
                <span className="text-[14.5px] text-[#e3ded7]">{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Right half with the form */}
      <section className="flex flex-1 items-center justify-center px-6 py-10 lg:px-10 lg:py-16">
        <div className="w-full max-w-sm">
          <div className="border border-line bg-white p-8 rounded-hero shadow-[0_1px_2px_rgba(12,12,13,0.05)] sm:p-10">
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AuthSplit;

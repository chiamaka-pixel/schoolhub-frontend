import type { ReactNode } from 'react';
import useCurrentUser from '../hooks/useCurrentUser';

function greetingWord() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

interface GreetingCardProps {
  eyebrow?: string;
  note?: string;
  actions?: ReactNode;
}

function GreetingCard({ eyebrow, note, actions }: GreetingCardProps) {
  const { user } = useCurrentUser();
  const name = user?.username ? user.username.split('_').join(' ').split(' ').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') : 'there';
  return (
    <section className="relative flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-hero bg-ink p-[30px] text-white">
      <div className="absolute -right-[70px] -top-[90px] h-[260px] w-[260px] rounded-full bg-red" aria-hidden />
      <div className="relative flex flex-1 basis-[360px] flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#c9c4be]">
          {eyebrow || user?.school_name || 'SchoolHub'}
        </p>
        <h1 className="font-display text-[40px] font-bold leading-[1.05]">
          {greetingWord()}, {name}.
        </h1>
        {note && <p className="text-[#c9c4be]">{note}</p>}
      </div>
      {actions && <div className="relative flex flex-wrap gap-2.5">{actions}</div>}
    </section>
  );
}

export default GreetingCard;

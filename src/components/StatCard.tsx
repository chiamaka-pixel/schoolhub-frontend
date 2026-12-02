import { useNavigate } from 'react-router-dom';
import useCountUp from '../hooks/useCountUp';

interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  suffix?: string;
  variant?: 'default' | 'red';
  // Make the card clickable: go to a page, or run a function.
  to?: string;
  onClick?: () => void;
  // For cards that act like tabs: true turns the card fully red.
  selected?: boolean;
}

function StatCard({
  label,
  value,
  note,
  suffix = '',
  variant = 'default',
  to,
  onClick,
  selected,
}: StatCardProps) {
  const navigate = useNavigate();
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const counted = useCountUp(numeric ? value : 0);
  const shown = numeric ? Math.round(counted).toLocaleString() : value;

  const interactive = Boolean(to || onClick);
  const isRed = selected !== undefined ? selected : variant === 'red';

  const colors = isRed
    ? 'border-red bg-red text-white hover:bg-red-dark'
    : interactive
      ? 'border-line bg-white hover:border-red'
      : 'border-line bg-white hover:border-ink';

  const className = `flex min-h-[132px] flex-1 basis-[200px] flex-col justify-between gap-1.5 rounded-card border p-5 text-left transition-colors duration-150 ${colors}`;

  const inner = (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.1em]">{label}</p>
      <p className="font-display text-[34px] font-bold leading-[1.05] tabular-nums">{shown}{suffix}</p>
      {note && <p className={`text-[13.5px] ${isRed ? 'text-[#ffe3e6]' : 'text-muted'}`}>{note}</p>}
    </>
  );

  if (!interactive) {
    return <div className={className}>{inner}</div>;
  }

  const handleClick = () => {
    if (onClick) onClick();
    if (to) navigate(to);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={selected !== undefined ? selected : undefined}
      className={className}
    >
      {inner}
    </button>
  );
}

export default StatCard;
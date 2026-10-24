import useCountUp from '../hooks/useCountUp';

interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  suffix?: string;
  variant?: 'default' | 'red';
}

function StatCard({ label, value, note, suffix = '', variant = 'default' }: StatCardProps) {
  const isRed = variant === 'red';
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const counted = useCountUp(numeric ? value : 0);
  const shown = numeric ? Math.round(counted).toLocaleString() : value;
  return (
    <div
      className={`flex min-h-[132px] flex-1 basis-[200px] flex-col justify-between gap-1.5 rounded-card border p-5 transition-colors duration-150 ${
        isRed ? 'border-red bg-red text-white hover:bg-red-dark' : 'border-line bg-white hover:border-ink'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.1em]">{label}</p>
      <p className="font-display text-[34px] font-bold leading-[1.05] tabular-nums">{shown}{suffix}</p>
      {note && <p className={`text-[13.5px] ${isRed ? 'text-[#ffe3e6]' : 'text-muted'}`}>{note}</p>}
    </div>
  );
}

export default StatCard;

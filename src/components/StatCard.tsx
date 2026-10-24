interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  variant?: 'default' | 'red';
}

function StatCard({ label, value, note, variant = 'default' }: StatCardProps) {
  const isRed = variant === 'red';
  return (
    <div
      className={`flex min-h-[132px] flex-1 basis-[200px] flex-col justify-between gap-1.5 rounded-card border p-5 ${
        isRed ? 'border-red bg-red text-white' : 'border-line bg-white'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.1em]">{label}</p>
      <p className="font-display text-[34px] font-bold leading-[1.05]">{value}</p>
      {note && <p className={`text-[13.5px] ${isRed ? 'text-[#ffe3e6]' : ''}`}>{note}</p>}
    </div>
  );
}

export default StatCard;

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
  className?: string;
}

function EmptyState({ icon: Icon, title, hint, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center gap-1.5 rounded-panel border border-line bg-white px-6 py-10 text-center ${className}`}>
      {Icon && <Icon size={28} strokeWidth={1.8} aria-hidden className="mb-1 text-muted" />}
      <p className="font-semibold text-tx">{title}</p>
      {hint && <p className="max-w-sm text-[13.5px] text-muted">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export default EmptyState;

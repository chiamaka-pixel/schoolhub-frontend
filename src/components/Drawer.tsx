import type { ReactNode } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  children: ReactNode;
}

function Drawer({ open, onClose, eyebrow, children }: DrawerProps) {
  if (!open) return null;
  return (
    <aside
      aria-label={eyebrow}
      className="fixed inset-y-0 right-0 z-20 flex w-[min(400px,100%)] flex-col gap-[18px] overflow-auto border-l border-line bg-white p-6 shadow-[-12px_0_32px_rgba(12,12,13,0.12)]"
    >
      <div className="flex items-start justify-between gap-3">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{eyebrow}</p>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-btn border border-line bg-white transition-colors hover:border-ink"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18 M6 6l12 12" />
          </svg>
        </button>
      </div>
      {children}
    </aside>
  );
}

export default Drawer;

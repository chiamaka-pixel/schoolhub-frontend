interface SegmentedOption {
  value: string;
  label: string;
}

interface SegmentedProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}

function Segmented({ options, value, onChange, ariaLabel }: SegmentedProps) {
  return (
    <div className="inline-flex flex-wrap gap-0.5 rounded-btn bg-[#ebe7e1] p-1" role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-[40px] rounded-[7px] px-3.5 font-semibold transition-colors ${
              active ? 'bg-ink text-white' : 'bg-transparent text-muted hover:text-tx'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default Segmented;

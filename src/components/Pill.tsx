type Status = 'Paid' | 'Partial' | 'Unpaid' | 'Overdue';

const statusClasses: Record<Status, string> = {
  Paid: 'bg-[#e1f0e6] text-[#17603a]',
  Partial: 'bg-[#fbefd5] text-[#7a4b00]',
  Unpaid: 'bg-[#e9e5df] text-[#3a3733]',
  Overdue: 'bg-red text-white',
};

function Pill({ status, className = '' }: { status: Status; className?: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold ${statusClasses[status]} ${className}`}
    >
      {status}
    </span>
  );
}

export default Pill;

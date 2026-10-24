function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-btn bg-[#ebe7e1] ${className}`} />;
}

export default Skeleton;

import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border border-purple-100 ${className}`}>
      {children}
    </div>
  );
}

export default Card;
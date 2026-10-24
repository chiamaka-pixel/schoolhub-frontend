import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`border border-line bg-white p-5 rounded-card ${className}`}>
      {children}
    </div>
  );
}

export default Card;

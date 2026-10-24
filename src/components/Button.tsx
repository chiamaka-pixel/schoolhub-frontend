import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'red' | 'dark' | 'outline' | 'line';
type Size = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  red: 'border-red bg-red text-white hover:border-red-dark hover:bg-red-dark',
  dark: 'border-ink bg-ink text-white hover:border-[#2a2a30] hover:bg-[#2a2a30]',
  outline: 'border-line bg-white text-tx hover:border-ink',
  line: 'border-[#4a4a52] bg-transparent text-white hover:border-white',
};

const sizeClasses: Record<Size, string> = {
  md: 'min-h-[44px] px-[18px]',
  sm: 'min-h-[36px] px-3 text-[13.5px]',
};

function Button({ variant = 'outline', size = 'md', className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-btn border font-semibold transition-colors ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;

import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  action?: ReactNode;
}

function PageHeader({ title, subtitle, backTo, action }: PageHeaderProps) {
  return (
    <div className="mb-5">
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-[13.5px] text-muted transition-colors duration-150 hover:text-tx"
        >
          <ArrowLeft size={15} aria-hidden />
          Back
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[26px]">{title}</h2>
          {subtitle && <p className="text-[13.5px] text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

export default PageHeader;

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

const EmptyState = ({ icon: Icon, title, description, action, className }: EmptyStateProps) => {
  return (
    <div
      className={`prism-glass flex flex-col items-center justify-center rounded-xl px-6 py-14 text-center ${className ?? ''}`}
    >
      <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
        <div className="prism-edge absolute inset-0 rounded-2xl opacity-60" />
        <Icon className="relative h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-[14px] font-medium text-foreground">{title}</h3>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">{description}</p>
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
};

export default EmptyState;

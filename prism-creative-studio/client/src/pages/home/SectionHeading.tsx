import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

const SectionHeading = ({ title, description, action }: SectionHeadingProps) => {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="min-w-0">
        <h2 className="font-display text-[18px] font-semibold leading-tight text-foreground">{title}</h2>
        {description ? (
          <p className="mt-1 text-[12px] text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
};

export default SectionHeading;

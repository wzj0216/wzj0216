import { cn } from '@client/src/lib/utils';
import { PROJECT_STATUS_STYLES, WORK_STATUS_STYLES } from '@client/src/lib/palette';
import {
  PROJECT_STATUS_LABELS,
  WORK_STATUS_LABELS,
  type ProjectStatus,
  type WorkStatus,
} from '@shared/api.interface';

interface StatusBadgeProps {
  status: WorkStatus | ProjectStatus;
  variant?: 'work' | 'project';
  className?: string;
}

const StatusBadge = ({ status, variant = 'work', className }: StatusBadgeProps) => {
  const style =
    variant === 'work'
      ? WORK_STATUS_STYLES[status as WorkStatus]
      : PROJECT_STATUS_STYLES[status as ProjectStatus];
  const label =
    variant === 'work'
      ? WORK_STATUS_LABELS[status as WorkStatus]
      : PROJECT_STATUS_LABELS[status as ProjectStatus];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] leading-none',
        style,
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {label}
    </span>
  );
};

export default StatusBadge;

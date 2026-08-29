import type { Priority } from '../../types/kanban';
import { PRIORITY_META } from '../../lib/kanban';

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
      style={{
        backgroundColor: `hsl(${meta.hsl} / 0.12)`,
        color: `hsl(${meta.hsl})`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: `hsl(${meta.hsl})` }}
      />
      {meta.label}
    </span>
  );
}

import { CalendarDays } from 'lucide-react';
import type { Member, Task } from '../../types/kanban';
import { formatDueDate, isOverdue } from '../../lib/kanban';
import { AvatarStack } from './Avatar';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  members: Member[];
  overlay?: boolean;
}

export function TaskCard({ task, members, overlay = false }: TaskCardProps) {
  const assignees = members.filter((m) => task.assigneeIds.includes(m.id));
  const overdue = task.dueDate !== null && isOverdue(task.dueDate);

  return (
    <div
      className={`rounded-xl border p-3.5 text-left transition-all duration-200 ${
        overlay
          ? 'shadow-glow rotate-2 scale-[1.03] cursor-grabbing'
          : 'shadow-elegant hover:-translate-y-0.5 hover:shadow-glow cursor-grab active:cursor-grabbing'
      }`}
      style={{
        backgroundColor: 'hsl(var(--card))',
        borderColor: overlay ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border))',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <span
          className="text-[10px] font-semibold tracking-wide"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          {task.ref}
        </span>
      </div>

      <h3
        className="mt-2 text-sm font-semibold leading-snug"
        style={{ color: 'hsl(var(--card-foreground))' }}
      >
        {task.title}
      </h3>

      {task.description && (
        <p
          className="mt-1 text-xs leading-relaxed line-clamp-2"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <AvatarStack members={assignees} max={3} />
        {task.dueDate && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={
              overdue
                ? {
                    backgroundColor: 'hsl(var(--destructive) / 0.12)',
                    color: 'hsl(var(--destructive))',
                  }
                : {
                    backgroundColor: 'hsl(var(--muted))',
                    color: 'hsl(var(--muted-foreground))',
                  }
            }
          >
            <CalendarDays size={12} />
            {formatDueDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}

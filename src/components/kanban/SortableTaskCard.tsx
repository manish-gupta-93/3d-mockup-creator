import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Member, Task } from '../../types/kanban';
import { TaskCard } from './TaskCard';

interface SortableTaskCardProps {
  task: Task;
  members: Member[];
  onOpen: (task: Task) => void;
}

export function SortableTaskCard({ task, members, onOpen }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { type: 'task' } });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        touchAction: 'none',
      }}
      className={isDragging ? 'opacity-30' : undefined}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(task)}
    >
      <TaskCard task={task} members={members} />
    </div>
  );
}

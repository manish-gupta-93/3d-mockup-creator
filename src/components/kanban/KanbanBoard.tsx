import { useCallback, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import type { Column, ColumnColor, Member, Task } from '../../types/kanban';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  columns: Column[];
  tasks: Record<string, Task>;
  members: Member[];
  visibleTaskIds: Record<string, string[]>;
  onMoveTask: (taskId: string, toColumnId: string, beforeTaskId: string | null) => void;
  onReorderTask: (taskId: string, overTaskId: string) => void;
  onMoveColumn: (from: number, to: number) => void;
  onAddColumn: (title: string) => void;
  onAddTask: (columnId: string) => void;
  onOpenTask: (task: Task) => void;
  onRenameColumn: (columnId: string, title: string) => void;
  onSetColumnColor: (columnId: string, color: ColumnColor) => void;
  onDeleteColumn: (columnId: string) => void;
}

export function KanbanBoard({
  columns,
  tasks,
  members,
  visibleTaskIds,
  onMoveTask,
  onReorderTask,
  onMoveColumn,
  onAddColumn,
  onAddTask,
  onOpenTask,
  onRenameColumn,
  onSetColumnColor,
  onDeleteColumn,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const suppressClick = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const columnOfTask = (taskId: string) =>
    columns.find((col) => col.taskIds.includes(taskId));

  // Tasks may drop on cards or columns; column drags only target columns,
  // resolving drops on cards to the card's column.
  const collisionDetection: CollisionDetection = useCallback(
    (args) => {
      const collisions = closestCorners(args);
      if (tasks[String(args.active.id)]) return collisions;
      const seen = new Set<string>();
      const mapped: typeof collisions = [];
      for (const collision of collisions) {
        const id = String(collision.id);
        const columnId = tasks[id]
          ? columns.find((col) => col.taskIds.includes(id))?.id
          : id;
        if (!columnId || seen.has(columnId)) continue;
        seen.add(columnId);
        mapped.push({ ...collision, id: columnId });
      }
      return mapped;
    },
    [tasks, columns],
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks[String(event.active.id)];
    if (task) {
      setActiveTask(task);
      suppressClick.current = true;
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId || !tasks[activeId]) return;

    const fromColumn = columnOfTask(activeId);
    const overColumn = tasks[overId]
      ? columnOfTask(overId)
      : columns.find((col) => col.id === overId);
    if (!fromColumn || !overColumn || fromColumn.id === overColumn.id) return;

    onMoveTask(activeId, overColumn.id, tasks[overId] ? overId : null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 120);
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    if (!tasks[activeId]) {
      const from = columns.findIndex((col) => col.id === activeId);
      const to = columns.findIndex((col) => col.id === overId);
      if (from >= 0 && to >= 0) onMoveColumn(from, to);
      return;
    }

    if (tasks[overId]) {
      const fromColumn = columnOfTask(activeId);
      const overColumn = columnOfTask(overId);
      if (fromColumn && overColumn && fromColumn.id === overColumn.id) {
        onReorderTask(activeId, overId);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="flex items-start gap-4 p-6 min-w-max">
        <SortableContext
          items={columns.map((col) => col.id)}
          strategy={horizontalListSortingStrategy}
        >
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={(visibleTaskIds[column.id] ?? [])
                .map((id) => tasks[id])
                .filter((t): t is Task => Boolean(t))}
              members={members}
              onOpenTask={(task) => {
                if (!suppressClick.current) onOpenTask(task);
              }}
              onAddTask={onAddTask}
              onRename={onRenameColumn}
              onSetColor={onSetColumnColor}
              onDelete={onDeleteColumn}
            />
          ))}
        </SortableContext>
        <AddColumnComposer onAdd={onAddColumn} />
      </div>
      <DragOverlay
        dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }}
      >
        {activeTask ? (
          <div className="w-72">
            <TaskCard task={activeTask} members={members} overlay />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function AddColumnComposer({ onAdd }: { onAdd: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const submit = () => {
    const title = draft.trim();
    if (title) onAdd(title);
    setDraft('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-72 shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-dashed py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-solid"
        style={{
          borderColor: 'hsl(var(--border))',
          color: 'hsl(var(--muted-foreground))',
        }}
      >
        <Plus size={16} /> Add column
      </button>
    );
  }

  return (
    <div
      className="flex w-72 shrink-0 items-center gap-2 rounded-2xl border p-2 shadow-elegant"
      style={{
        backgroundColor: 'hsl(var(--card))',
        borderColor: 'hsl(var(--ring))',
      }}
    >
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') {
            setDraft('');
            setOpen(false);
          }
        }}
        placeholder="Column name, e.g. Blocked"
        maxLength={40}
        className="w-full min-w-0 rounded-lg border px-2.5 py-1.5 text-sm outline-none"
        style={{
          backgroundColor: 'hsl(var(--card))',
          borderColor: 'hsl(var(--border))',
          color: 'hsl(var(--foreground))',
        }}
      />
      <button
        onClick={submit}
        disabled={!draft.trim()}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity disabled:opacity-40 gradient-primary"
      >
        Add
      </button>
      <button
        onClick={() => {
          setDraft('');
          setOpen(false);
        }}
        title="Cancel"
        className="rounded-md p-1 transition-colors hover:bg-[hsl(var(--muted))]"
        style={{ color: 'hsl(var(--muted-foreground))' }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

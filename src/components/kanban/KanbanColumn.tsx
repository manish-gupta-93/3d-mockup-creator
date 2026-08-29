import { useState } from 'react';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Column, ColumnColor, Member, Task } from '../../types/kanban';
import { COLUMN_COLOR_ORDER, COLUMN_COLORS } from '../../lib/kanban';
import { SortableTaskCard } from './SortableTaskCard';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  members: Member[];
  onOpenTask: (task: Task) => void;
  onAddTask: (columnId: string) => void;
  onRename: (columnId: string, title: string) => void;
  onSetColor: (columnId: string, color: ColumnColor) => void;
  onDelete: (columnId: string) => void;
}

export function KanbanColumn({
  column,
  tasks,
  members,
  onOpenTask,
  onAddTask,
  onRename,
  onSetColor,
  onDelete,
}: KanbanColumnProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id, data: { type: 'column' } });

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(column.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const commitRename = () => {
    const title = draft.trim();
    if (title && title !== column.title) onRename(column.id, title);
    setEditing(false);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setConfirmDelete(false);
  };

  return (
    <section
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex w-72 shrink-0 flex-col rounded-2xl border ${isDragging ? 'opacity-50' : ''}`}
      aria-label={`${column.title} column`}
    >
      {/* Header */}
      <header
        className="relative flex items-center gap-2 rounded-t-2xl border-b px-3 py-2.5"
        style={{
          backgroundColor: 'hsl(var(--card) / 0.6)',
          borderColor: 'hsl(var(--border))',
        }}
      >
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: `hsl(${COLUMN_COLORS[column.color]})` }}
        />
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') setEditing(false);
            }}
            maxLength={40}
            className="w-full min-w-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold outline-none"
            style={{
              backgroundColor: 'hsl(var(--card))',
              borderColor: 'hsl(var(--ring))',
              color: 'hsl(var(--foreground))',
            }}
            aria-label="Column name"
          />
        ) : (
          <button
            onClick={() => {
              setDraft(column.title);
              setEditing(true);
            }}
            title="Rename column"
            className="truncate text-sm font-semibold hover:opacity-70 transition-opacity"
            style={{ color: 'hsl(var(--foreground))' }}
          >
            {column.title}
          </button>
        )}
        <span
          className="ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: `hsl(${COLUMN_COLORS[column.color]} / 0.12)`,
            color: `hsl(${COLUMN_COLORS[column.color]})`,
          }}
        >
          {column.taskIds.length}
        </span>
        <button
          {...attributes}
          {...listeners}
          title="Drag to reorder column"
          className="rounded-md p-1 transition-colors hover:bg-[hsl(var(--muted))] cursor-grab active:cursor-grabbing"
          style={{ color: 'hsl(var(--muted-foreground))', touchAction: 'none' }}
          aria-label={`Drag ${column.title} column`}
        >
          <GripVertical size={15} />
        </button>
        <button
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
          title="Column options"
          className="rounded-md p-1 transition-colors hover:bg-[hsl(var(--muted))]"
          style={{ color: 'hsl(var(--muted-foreground))' }}
          aria-label={`${column.title} options`}
        >
          <MoreHorizontal size={15} />
        </button>

        {/* Column menu */}
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={closeMenu} />
            <div
              className="absolute right-2 top-11 z-20 w-52 rounded-xl border p-2 shadow-elegant"
              style={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
              }}
            >
              <p
                className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Accent color
              </p>
              <div className="flex gap-1.5 px-1 pb-2">
                {COLUMN_COLOR_ORDER.map((color) => (
                  <button
                    key={color}
                    onClick={() => onSetColor(column.id, color)}
                    title={color}
                    aria-label={`Set ${color} accent`}
                    className="h-5 w-5 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: `hsl(${COLUMN_COLORS[color]})`,
                      borderColor:
                        column.color === color
                          ? 'hsl(var(--foreground))'
                          : 'transparent',
                    }}
                  />
                ))}
              </div>
              <div
                className="my-1 h-px"
                style={{ backgroundColor: 'hsl(var(--border))' }}
              />
              <button
                onClick={() => {
                  closeMenu();
                  setDraft(column.title);
                  setEditing(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors hover:bg-[hsl(var(--muted))]"
                style={{ color: 'hsl(var(--foreground))' }}
              >
                <Pencil size={13} /> Rename column
              </button>
              {confirmDelete ? (
                <button
                  onClick={() => onDelete(column.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold"
                  style={{
                    color: 'hsl(var(--destructive-foreground))',
                    backgroundColor: 'hsl(var(--destructive))',
                  }}
                >
                  <Trash2 size={13} /> Confirm — deletes {column.taskIds.length} task
                  {column.taskIds.length === 1 ? '' : 's'}
                </button>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors hover:bg-[hsl(var(--destructive)/0.1)]"
                  style={{ color: 'hsl(var(--destructive))' }}
                >
                  <Trash2 size={13} /> Delete column
                </button>
              )}
            </div>
          </>
        )}
      </header>

      {/* Cards */}
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[72px] flex-col gap-2.5 px-2.5 py-3">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              members={members}
              onOpen={onOpenTask}
            />
          ))}
          {tasks.length === 0 && (
            <div
              className="flex h-20 items-center justify-center rounded-xl border-2 border-dashed text-xs font-medium"
              style={{
                borderColor: 'hsl(var(--border))',
                color: 'hsl(var(--muted-foreground))',
              }}
            >
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>

      {/* Footer */}
      <div className="px-2.5 pb-3">
        <button
          onClick={() => onAddTask(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed py-2 text-xs font-semibold transition-all hover:border-solid hover:-translate-y-px"
          style={{
            borderColor: 'hsl(var(--border))',
            color: 'hsl(var(--muted-foreground))',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'hsl(var(--primary))')}
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = 'hsl(var(--muted-foreground))')
          }
        >
          <Plus size={14} /> Add task
        </button>
      </div>
    </section>
  );
}

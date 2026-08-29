import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import type { Column, Member, Priority, Task, TaskInput } from '../../types/kanban';
import { PRIORITY_META, PRIORITY_ORDER } from '../../lib/kanban';
import { Avatar } from './Avatar';

interface TaskModalProps {
  mode: 'create' | 'edit';
  initial?: Task;
  defaultColumnId: string;
  columns: Column[];
  members: Member[];
  onClose: () => void;
  onSave: (input: TaskInput, columnId: string) => void;
  onDelete?: (taskId: string) => void;
}

const inputStyle = {
  backgroundColor: 'hsl(var(--card))',
  borderColor: 'hsl(var(--border))',
  color: 'hsl(var(--foreground))',
};

export function TaskModal({
  mode,
  initial,
  defaultColumnId,
  columns,
  members,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [assigneeIds, setAssigneeIds] = useState<string[]>(initial?.assigneeIds ?? []);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [columnId, setColumnId] = useState(
    initial
      ? columns.find((c) => c.taskIds.includes(initial.id))?.id ?? defaultColumnId
      : defaultColumnId,
  );
  const [titleError, setTitleError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggleAssignee = (id: string) => {
    setAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError('A task title is required.');
      return;
    }
    onSave(
      {
        title: trimmed,
        description: description.trim(),
        priority,
        assigneeIds,
        dueDate: dueDate || null,
      },
      columnId,
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'create' ? 'New task' : 'Edit task'}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border shadow-elegant"
        style={{
          backgroundColor: 'hsl(var(--card))',
          borderColor: 'hsl(var(--border))',
        }}
      >
        <header
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'hsl(var(--border))' }}
        >
          <h2
            className="text-base font-bold"
            style={{ color: 'hsl(var(--foreground))' }}
          >
            {mode === 'create' ? 'New task' : `Edit ${initial?.ref ?? 'task'}`}
          </h2>
          <button
            onClick={onClose}
            title="Close"
            className="rounded-md p-1.5 transition-colors hover:bg-[hsl(var(--muted))]"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          >
            <X size={16} />
          </button>
        </header>

        <div className="flex flex-col gap-5 px-5 py-5">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              Title
            </label>
            <input
              id="task-title"
              autoFocus
              value={title}
              maxLength={120}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
              placeholder="e.g. Polish the export preview"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[hsl(var(--ring))] transition-colors"
              style={inputStyle}
            />
            {titleError && (
              <p
                className="mt-1 text-xs font-medium"
                style={{ color: 'hsl(var(--destructive))' }}
              >
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-desc"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              Description
            </label>
            <textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add context for whoever picks this up…"
              className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus:border-[hsl(var(--ring))] transition-colors"
              style={inputStyle}
            />
          </div>

          {/* Priority */}
          <div>
            <p
              className="mb-1.5 text-xs font-semibold"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              Priority
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {PRIORITY_ORDER.map((p) => {
                const selected = priority === p;
                return (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    className="rounded-lg border py-1.5 text-xs font-semibold transition-all"
                    style={
                      selected
                        ? {
                            borderColor: `hsl(${PRIORITY_META[p].hsl})`,
                            backgroundColor: `hsl(${PRIORITY_META[p].hsl} / 0.12)`,
                            color: `hsl(${PRIORITY_META[p].hsl})`,
                          }
                        : {
                            borderColor: 'hsl(var(--border))',
                            color: 'hsl(var(--muted-foreground))',
                          }
                    }
                  >
                    {PRIORITY_META[p].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assignees */}
          <div>
            <p
              className="mb-1.5 text-xs font-semibold"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              Assignees
            </p>
            <div className="flex flex-wrap gap-1.5">
              {members.map((member) => {
                const selected = assigneeIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    onClick={() => toggleAssignee(member.id)}
                    className="flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs font-medium transition-all"
                    style={
                      selected
                        ? {
                            borderColor: 'hsl(var(--primary))',
                            backgroundColor: 'hsl(var(--primary) / 0.1)',
                            color: 'hsl(var(--primary))',
                          }
                        : {
                            borderColor: 'hsl(var(--border))',
                            color: 'hsl(var(--muted-foreground))',
                          }
                    }
                  >
                    <Avatar member={member} size="sm" />
                    {member.name.split(' ')[0]}
                    {selected && <Check size={12} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due date + column */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-due"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Due date
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none focus:border-[hsl(var(--ring))] transition-colors"
                  style={inputStyle}
                />
                {dueDate && (
                  <button
                    onClick={() => setDueDate('')}
                    title="Clear due date"
                    className="rounded-md p-1.5 transition-colors hover:bg-[hsl(var(--muted))]"
                    style={{ color: 'hsl(var(--muted-foreground))' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            <div>
              <label
                htmlFor="task-column"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Column
              </label>
              <select
                id="task-column"
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none focus:border-[hsl(var(--ring))] transition-colors"
                style={inputStyle}
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <footer
          className="flex items-center justify-between gap-3 border-t px-5 py-4"
          style={{ borderColor: 'hsl(var(--border))' }}
        >
          {mode === 'edit' && onDelete && initial ? (
            confirmDelete ? (
              <button
                onClick={() => {
                  onDelete(initial.id);
                  onClose();
                }}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'hsl(var(--destructive))' }}
              >
                Confirm delete
              </button>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors hover:bg-[hsl(var(--destructive)/0.1)]"
                style={{ color: 'hsl(var(--destructive))' }}
              >
                <Trash2 size={13} /> Delete
              </button>
            )
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-xs font-semibold transition-colors hover:bg-[hsl(var(--muted))]"
              style={{
                borderColor: 'hsl(var(--border))',
                color: 'hsl(var(--foreground))',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-elegant transition-all hover:shadow-glow hover:-translate-y-0.5 gradient-primary"
            >
              {mode === 'create' ? 'Create task' : 'Save changes'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

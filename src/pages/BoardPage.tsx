import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useKanbanStore } from '../store/kanban';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { TaskModal } from '../components/kanban/TaskModal';
import { AvatarStack } from '../components/kanban/Avatar';
import type { Priority, Task, TaskInput } from '../types/kanban';
import { PRIORITY_META, PRIORITY_ORDER } from '../lib/kanban';

type ModalState =
  | { mode: 'create'; columnId: string }
  | { mode: 'edit'; task: Task }
  | null;

export function BoardPage() {
  const store = useKanbanStore();
  const { columns, tasks, members } = store.state;

  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [modal, setModal] = useState<ModalState>(null);

  const visibleTaskIds = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map: Record<string, string[]> = {};
    for (const col of columns) {
      map[col.id] = col.taskIds.filter((id) => {
        const task = tasks[id];
        if (!task) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (
          q &&
          !`${task.title} ${task.description} ${task.ref}`.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
    }
    return map;
  }, [columns, tasks, query, priorityFilter]);

  const totalTasks = Object.keys(tasks).length;
  const visibleCount = Object.values(visibleTaskIds).reduce(
    (sum, ids) => sum + ids.length,
    0,
  );
  const filtering = query.trim() !== '' || priorityFilter !== 'all';

  const handleSave = (input: TaskInput, columnId: string) => {
    if (modal?.mode === 'edit') {
      store.updateTask(modal.task.id, input, columnId);
    } else {
      store.addTask(columnId, input);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header
        className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-6 py-4"
        style={{
          borderColor: 'hsl(var(--border))',
          backgroundColor: 'hsl(var(--card) / 0.6)',
        }}
      >
        <div className="mr-auto">
          <h1 className="text-lg font-bold text-gradient">Product Roadmap</h1>
          <p
            className="text-xs"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          >
            {filtering
              ? `Showing ${visibleCount} of ${totalTasks} tasks`
              : `${totalTasks} tasks · ${members.length} teammates`}
          </p>
        </div>

        <div className="relative">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks…"
            className="w-52 rounded-lg border py-2 pl-8 pr-3 text-sm outline-none focus:border-[hsl(var(--ring))] transition-colors"
            style={{
              backgroundColor: 'hsl(var(--card))',
              borderColor: 'hsl(var(--border))',
              color: 'hsl(var(--foreground))',
            }}
          />
        </div>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
          aria-label="Filter by priority"
          className="rounded-lg border px-2.5 py-2 text-xs font-medium outline-none focus:border-[hsl(var(--ring))] transition-colors"
          style={{
            backgroundColor: 'hsl(var(--card))',
            borderColor: 'hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          }}
        >
          <option value="all">All priorities</option>
          {PRIORITY_ORDER.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </select>

        <AvatarStack members={members} max={5} size="md" />

        <button
          onClick={() =>
            setModal({ mode: 'create', columnId: columns[0]?.id ?? '' })
          }
          className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-elegant transition-all hover:shadow-glow hover:-translate-y-0.5 gradient-primary"
        >
          <Plus size={14} /> New task
        </button>
      </header>

      <div className="gradient-subtle min-h-0 flex-1 overflow-auto">
        <KanbanBoard
          columns={columns}
          tasks={tasks}
          members={members}
          visibleTaskIds={visibleTaskIds}
          onMoveTask={store.moveTask}
          onReorderTask={store.reorderTask}
          onMoveColumn={store.moveColumn}
          onAddColumn={store.addColumn}
          onAddTask={(columnId) => setModal({ mode: 'create', columnId })}
          onOpenTask={(task) => setModal({ mode: 'edit', task })}
          onRenameColumn={store.renameColumn}
          onSetColumnColor={store.setColumnColor}
          onDeleteColumn={store.deleteColumn}
        />
      </div>

      {modal && (
        <TaskModal
          mode={modal.mode}
          initial={modal.mode === 'edit' ? modal.task : undefined}
          defaultColumnId={
            modal.mode === 'create' ? modal.columnId : columns[0]?.id ?? ''
          }
          columns={columns}
          members={members}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onDelete={modal.mode === 'edit' ? store.deleteTask : undefined}
        />
      )}
    </div>
  );
}

import { useEffect, useReducer } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import type { BoardState, ColumnColor, Task, TaskInput } from '../types/kanban';
import { COLUMN_COLOR_ORDER, uid } from '../lib/kanban';
import { createSeedState } from '../data/kanbanSeed';

const STORAGE_KEY = 'mockup-studio-kanban-v1';

type Action =
  | { type: 'column/add'; title: string }
  | { type: 'column/rename'; id: string; title: string }
  | { type: 'column/color'; id: string; color: ColumnColor }
  | { type: 'column/delete'; id: string }
  | { type: 'column/move'; from: number; to: number }
  | { type: 'task/add'; columnId: string; input: TaskInput }
  | { type: 'task/update'; id: string; patch: Partial<TaskInput>; columnId?: string }
  | { type: 'task/delete'; id: string }
  | { type: 'task/move'; id: string; toColumnId: string; beforeTaskId: string | null }
  | { type: 'task/reorder'; id: string; overId: string };

function removeTaskFromColumns(state: BoardState, taskId: string): BoardState['columns'] {
  return state.columns.map((col) =>
    col.taskIds.includes(taskId)
      ? { ...col, taskIds: col.taskIds.filter((id) => id !== taskId) }
      : col,
  );
}

function reducer(state: BoardState, action: Action): BoardState {
  switch (action.type) {
    case 'column/add': {
      const color = COLUMN_COLOR_ORDER[state.columns.length % COLUMN_COLOR_ORDER.length];
      return {
        ...state,
        columns: [
          ...state.columns,
          { id: uid(), title: action.title, color, taskIds: [] },
        ],
      };
    }
    case 'column/rename':
      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.id ? { ...col, title: action.title } : col,
        ),
      };
    case 'column/color':
      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.id ? { ...col, color: action.color } : col,
        ),
      };
    case 'column/delete': {
      const target = state.columns.find((col) => col.id === action.id);
      if (!target) return state;
      const tasks = { ...state.tasks };
      for (const taskId of target.taskIds) delete tasks[taskId];
      return {
        ...state,
        tasks,
        columns: state.columns.filter((col) => col.id !== action.id),
      };
    }
    case 'column/move':
      return {
        ...state,
        columns: arrayMove(state.columns, action.from, action.to),
      };
    case 'task/add': {
      const refNum = state.nextRef;
      const newTask: Task = {
        id: uid(),
        ref: `MC-${refNum}`,
        title: action.input.title,
        description: action.input.description,
        priority: action.input.priority,
        assigneeIds: action.input.assigneeIds,
        dueDate: action.input.dueDate,
        createdAt: Date.now(),
      };
      return {
        ...state,
        nextRef: refNum + 1,
        tasks: { ...state.tasks, [newTask.id]: newTask },
        columns: state.columns.map((col) =>
          col.id === action.columnId
            ? { ...col, taskIds: [newTask.id, ...col.taskIds] }
            : col,
        ),
      };
    }
    case 'task/update': {
      const existing = state.tasks[action.id];
      if (!existing) return state;
      const updated: Task = { ...existing, ...action.patch };
      let columns = state.columns;
      if (action.columnId) {
        const from = state.columns.find((col) => col.taskIds.includes(action.id));
        const to = state.columns.find((col) => col.id === action.columnId);
        if (from && to && from.id !== to.id) {
          columns = state.columns.map((col) => {
            if (col.id === from.id) {
              return { ...col, taskIds: col.taskIds.filter((id) => id !== action.id) };
            }
            if (col.id === to.id) {
              return { ...col, taskIds: [...col.taskIds, action.id] };
            }
            return col;
          });
        }
      }
      return { ...state, columns, tasks: { ...state.tasks, [action.id]: updated } };
    }
    case 'task/delete': {
      if (!state.tasks[action.id]) return state;
      const tasks = { ...state.tasks };
      delete tasks[action.id];
      return { ...state, tasks, columns: removeTaskFromColumns(state, action.id) };
    }
    case 'task/move': {
      const from = state.columns.find((col) => col.taskIds.includes(action.id));
      const to = state.columns.find((col) => col.id === action.toColumnId);
      if (!from || !to) return state;
      const without = removeTaskFromColumns(state, action.id);
      return {
        ...state,
        columns: without.map((col) => {
          if (col.id !== to.id) return col;
          const insertAt =
            action.beforeTaskId && col.taskIds.includes(action.beforeTaskId)
              ? col.taskIds.indexOf(action.beforeTaskId)
              : col.taskIds.length;
          const taskIds = [...col.taskIds];
          taskIds.splice(insertAt, 0, action.id);
          return { ...col, taskIds };
        }),
      };
    }
    case 'task/reorder': {
      const col = state.columns.find(
        (c) => c.taskIds.includes(action.id) && c.taskIds.includes(action.overId),
      );
      if (!col) return state;
      return {
        ...state,
        columns: state.columns.map((c) =>
          c.id === col.id
            ? {
                ...c,
                taskIds: arrayMove(
                  c.taskIds,
                  c.taskIds.indexOf(action.id),
                  c.taskIds.indexOf(action.overId),
                ),
              }
            : c,
        ),
      };
    }
    default:
      return state;
  }
}

function loadState(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BoardState;
      if (
        parsed &&
        Array.isArray(parsed.columns) &&
        Array.isArray(parsed.members) &&
        parsed.tasks &&
        typeof parsed.nextRef === 'number'
      ) {
        return parsed;
      }
    }
  } catch {
    // Corrupted storage — fall back to seed data.
  }
  return createSeedState();
}

export function useKanbanStore() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode / quota) — board still works in memory.
    }
  }, [state]);

  return {
    state,
    addColumn: (title: string) => dispatch({ type: 'column/add', title }),
    renameColumn: (id: string, title: string) => dispatch({ type: 'column/rename', id, title }),
    setColumnColor: (id: string, color: ColumnColor) => dispatch({ type: 'column/color', id, color }),
    deleteColumn: (id: string) => dispatch({ type: 'column/delete', id }),
    moveColumn: (from: number, to: number) => dispatch({ type: 'column/move', from, to }),
    addTask: (columnId: string, input: TaskInput) => dispatch({ type: 'task/add', columnId, input }),
    updateTask: (id: string, patch: Partial<TaskInput>, columnId?: string) =>
      dispatch({ type: 'task/update', id, patch, columnId }),
    deleteTask: (id: string) => dispatch({ type: 'task/delete', id }),
    moveTask: (id: string, toColumnId: string, beforeTaskId: string | null) =>
      dispatch({ type: 'task/move', id, toColumnId, beforeTaskId }),
    reorderTask: (id: string, overId: string) => dispatch({ type: 'task/reorder', id, overId }),
  };
}

export type KanbanStore = ReturnType<typeof useKanbanStore>;

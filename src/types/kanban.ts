export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export type ColumnColor =
  | 'violet'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate';

export interface Member {
  id: string;
  name: string;
  role: string;
  /** HSL triplet, e.g. "262 83% 58%" */
  color: string;
}

export interface Task {
  id: string;
  ref: string;
  title: string;
  description: string;
  priority: Priority;
  assigneeIds: string[];
  /** ISO date (yyyy-mm-dd) or null */
  dueDate: string | null;
  createdAt: number;
}

export interface Column {
  id: string;
  title: string;
  color: ColumnColor;
  taskIds: string[];
}

export interface BoardState {
  columns: Column[];
  tasks: Record<string, Task>;
  members: Member[];
  nextRef: number;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: Priority;
  assigneeIds: string[];
  dueDate: string | null;
}

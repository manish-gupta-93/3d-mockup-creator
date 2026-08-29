import type { ColumnColor, Priority } from '../types/kanban';

export const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];

export const PRIORITY_META: Record<Priority, { label: string; hsl: string }> = {
  urgent: { label: 'Urgent', hsl: '0 84% 60%' },
  high: { label: 'High', hsl: '24 90% 52%' },
  medium: { label: 'Medium', hsl: '217 91% 60%' },
  low: { label: 'Low', hsl: '220 9% 46%' },
};

export const COLUMN_COLOR_ORDER: ColumnColor[] = [
  'violet',
  'blue',
  'emerald',
  'amber',
  'rose',
  'slate',
];

export const COLUMN_COLORS: Record<ColumnColor, string> = {
  violet: '252 85% 60%',
  blue: '217 91% 60%',
  emerald: '160 84% 39%',
  amber: '38 92% 50%',
  rose: '347 77% 50%',
  slate: '220 9% 46%',
};

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function formatDueDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isOverdue(iso: string): boolean {
  const date = new Date(`${iso}T23:59:59`);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
}

export function daysFromNow(days: number): string {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

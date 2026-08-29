import type { BoardState, Member, Task } from '../types/kanban';
import { daysFromNow } from '../lib/kanban';

const members: Member[] = [
  { id: 'm-ava', name: 'Ava Chen', role: 'Product Lead', color: '262 83% 58%' },
  { id: 'm-marcus', name: 'Marcus Reid', role: 'Frontend Engineer', color: '217 91% 60%' },
  { id: 'm-priya', name: 'Priya Sharma', role: 'Product Designer', color: '330 81% 60%' },
  { id: 'm-diego', name: 'Diego Alvarez', role: 'Backend Engineer', color: '160 84% 39%' },
  { id: 'm-sofia', name: 'Sofia Novak', role: 'QA Engineer', color: '24 90% 52%' },
  { id: 'm-tomi', name: 'Tomi Okafor', role: 'DevOps Engineer', color: '200 90% 45%' },
];

function task(
  ref: number,
  title: string,
  description: string,
  priority: Task['priority'],
  assigneeIds: string[],
  dueDate: string | null = null,
): Task {
  return {
    id: `task-${ref}`,
    ref: `MC-${ref}`,
    title,
    description,
    priority,
    assigneeIds,
    dueDate,
    createdAt: Date.now() - ref * 3_600_000,
  };
}

const seedTasks: Task[] = [
  task(101, 'Cloud project sync', 'Persist scenes per user with an offline queue and conflict-free merge on reconnect.', 'high', ['m-diego', 'm-tomi']),
  task(102, 'Dark mode for the editor', 'Follow the existing HSL token system; audit contrast ratios for muted text on both themes.', 'medium', ['m-priya']),
  task(103, 'Keyboard shortcuts for model switching', 'Quick-switch between phone, laptop, can and poster with 1–4 while the canvas keeps focus.', 'low', ['m-marcus']),
  task(104, 'Poster model: paper curl physics', 'Subtle corner curl driven by a single slider so shots feel like real printed stock.', 'medium', ['m-marcus', 'm-priya'], daysFromNow(9)),
  task(105, 'Export presets (PNG / WebP / 4K)', 'Remember the last-used format, resolution and background per device model.', 'high', ['m-ava', 'm-marcus'], daysFromNow(6)),
  task(106, 'Onboarding checklist for first-time users', 'Three-step coach marks: pick a device, upload a design, export a shot.', 'low', ['m-ava', 'm-priya']),
  task(107, 'Texture upload: support SVG and WebP', 'Rasterize SVG client-side at 2x and cap uploads at 5MB with a friendly error state.', 'high', ['m-marcus'], daysFromNow(3)),
  task(108, 'Studio lighting presets', 'Softbox, golden hour and neon rim presets built on the existing ambient/directional rig.', 'medium', ['m-priya', 'm-sofia'], daysFromNow(5)),
  task(109, 'Fix UV seam bleeding on soda can', 'Mipmapping bleed along the label seam at oblique angles; needs a padding fix on the UV island.', 'urgent', ['m-diego'], daysFromNow(-1)),
  task(110, 'Drag-to-orbit camera inertia', 'Match the damping curve to the mockup carousel so both feel like one product.', 'medium', ['m-marcus', 'm-tomi']),
  task(111, 'Accessibility pass on sidebar controls', 'Visible focus rings, labeled sliders and screen-reader announcements on export.', 'high', ['m-priya'], daysFromNow(2)),
  task(112, 'High-res PNG export pipeline', 'Off-main-thread render at up to 4x DPR with a progress toast and retry on failure.', 'high', ['m-marcus', 'm-diego']),
  task(113, 'Aluminum laptop finish', 'Anisotropic metal material with a micro-scratch normal map for the lid.', 'medium', ['m-priya']),
  task(114, 'Perf: memoize environment loads', 'Cache drei environments per preset so switching models never refetches HDRIs.', 'low', ['m-tomi']),
];

export function createSeedState(): BoardState {
  const byRef = (refs: number[]) => refs.map((r) => `task-${r}`);
  return {
    members,
    tasks: Object.fromEntries(seedTasks.map((t) => [t.id, t])),
    columns: [
      { id: 'col-backlog', title: 'Backlog', color: 'slate', taskIds: byRef([101, 102, 103]) },
      { id: 'col-todo', title: 'To Do', color: 'blue', taskIds: byRef([104, 105, 106]) },
      { id: 'col-progress', title: 'In Progress', color: 'violet', taskIds: byRef([107, 108, 109]) },
      { id: 'col-review', title: 'In Review', color: 'amber', taskIds: byRef([110, 111]) },
      { id: 'col-done', title: 'Done', color: 'emerald', taskIds: byRef([112, 113, 114]) },
    ],
    nextRef: 115,
  };
}

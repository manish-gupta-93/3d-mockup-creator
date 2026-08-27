# `src/` — Application Source

All runtime code for 3D Mockup Studio lives here.

## Boot flow

```
main.tsx  →  App.tsx  →  router.tsx  →  pages/EditorPage.tsx
```

1. `main.tsx` — creates the React root on `#root`, imports `index.css`, and renders `<App />` inside `<StrictMode>`.
2. `App.tsx` — root component; renders `<RouterProvider router={router} />`.
3. `router.tsx` — a `createMemoryRouter` with a single `/` route pointing at `EditorPage`.
4. `pages/EditorPage.tsx` — the whole application UI (sidebar + 3D canvas).

## Entry files

| File        | Role |
| ----------- | ---- |
| `main.tsx`  | DOM entry point; mounts the React app and global CSS |
| `App.tsx`   | Root component; mounts the router |
| `router.tsx`| Route table (single `/` route, memory router) |
| `index.css` | Tailwind entry (`@import "tailwindcss"`), HSL design tokens for light/dark (`:root` / `.dark`), and shared utility classes (`gradient-primary`, `shadow-glow`, `shadow-elegant`, `glass`, `text-gradient`) |
| `App.css`   | App-scoped stylesheet (present from the template; currently not imported) |

## Directories

| Directory    | Contents | Documentation |
| ------------ | -------- | ------------- |
| `components/` | `MainCanvas` (R3F scene + export), `Models` (procedural mockups), `Sidebar` (control panel) | [README](./components/README.md) |
| `pages/`      | `EditorPage` — composes sidebar, canvas, and store | [README](./pages/README.md) |
| `store/`      | `useMockupStore` — hook-based editor state | [README](./store/README.md) |
| `assets/`     | Bundled media (`hero.png`, `react.svg`, `vite.svg`); template leftovers, not currently imported by the app | — |

## Conventions

- **TypeScript everywhere** — props and store state are explicitly typed (e.g. `ModelType`, `CanvasRef`); the build runs `tsc -b` before bundling.
- **Named exports** for components and hooks (`EditorPage`, `Sidebar`, `useMockupStore`); only `App` is a default export.
- **Presentational components take props + callbacks** — `Sidebar` and `MainCanvas` own no editor state; `EditorPage` wires them to the store.
- **Styling** is Tailwind utilities plus token references written as inline `style={{ color: 'hsl(var(--token))' }}` so themed colors stay centralized in `index.css`.

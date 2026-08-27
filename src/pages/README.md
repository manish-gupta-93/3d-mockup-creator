# `src/pages/` — Route-Level Pages

Pages are the composition layer: they own the store connection and arrange components, while the components themselves stay presentational.

## `EditorPage.tsx` — `EditorPage`

The app's single route (`/` in [`router.tsx`](../router.tsx)). It:

1. **Reads the store** — `useMockupStore()` provides `modelType`, `textureUrl`, `bgColor`, and both light intensities plus their setters.
2. **Holds the canvas ref** — `useRef<CanvasRef>(null)` is attached to `<MainCanvas>` so the page can call its imperative `exportImage()` API.
3. **Wires the layout** — a full-screen flex row: `<Sidebar>` (fixed `w-72` column) on the left, `<MainCanvas>` (flex-1) on the right.
4. **Connects actions** — sidebar callbacks map straight onto store setters (`onUpload` → `handleImageUpload`), and `onExport` delegates to `canvasRef.current.exportImage()`.

There are no other routes; new full-screen views should be added here as siblings and registered in `router.tsx`.

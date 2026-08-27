# 3D Mockup Studio

A browser-based product mockup creator. Pick a procedurally built 3D model — phone, laptop, soda can, or poster — apply your own artwork as a texture, tune the backdrop and lighting, orbit the shot in real time, and export it as a PNG. Everything renders client-side with WebGL; no server, no accounts, no uploads leaving your machine.

## Features

- **Four procedural mockup models** — Phone, Laptop, Soda Can, and Poster, all built from Three.js primitives at runtime (no external model files to download)
- **Live design preview** — upload a PNG/JPG and it is applied instantly as the texture on the model's screen or print surface
- **Scene controls** — background color picker plus ambient and directional light intensity sliders
- **Studio-style presentation** — HDR environment lighting, soft contact shadows, real-time shadow maps, and a subtle idle float animation
- **Interactive camera** — drag to orbit, scroll to zoom (pan is disabled and angle/distance are clamped so the shot always stays framed)
- **One-click PNG export** — downloads the current view as `mockup-<model>-<timestamp>.png`

## Tech Stack

| Area        | Technology |
| ----------- | ---------- |
| UI          | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| 3D          | [three](https://threejs.org) with [@react-three/fiber](https://r3f.docs.pmnd.rs) and [@react-three/drei](https://drei.docs.pmnd.rs) |
| Styling     | [Tailwind CSS 4](https://tailwindcss.com) (via `@tailwindcss/postcss`) with HSL design tokens |
| Icons       | [lucide-react](https://lucide.dev) |
| Routing     | [react-router-dom 7](https://reactrouter.com) (memory router, single route) |
| Build       | [Vite 8](https://vite.dev) + `tsc -b` |
| Lint        | [Oxlint](https://oxc.rs/docs/guide/usage/linter) |

## Getting Started

**Prerequisites:** Node.js 20.19+ (or 22.12+, required by Vite 8) and npm.

```bash
# install dependencies
npm install

# start the dev server with HMR
npm run dev
```

Then open the URL Vite prints (default: `http://localhost:5173`).

### Scripts

| Command         | What it does                                            |
| --------------- | ------------------------------------------------------- |
| `npm run dev`   | Start the Vite dev server with hot module replacement     |
| `npm run build` | Type-check (`tsc -b`) and produce a production build in `dist/` |
| `npm run lint`  | Run Oxlint over the codebase                            |
| `npm run preview` | Serve the production build locally                    |

## Using the Studio

1. **Pick a model** — choose Phone, Laptop, Soda Can, or Poster in the sidebar.
2. **Upload a design** — select a PNG/JPG; it becomes the texture on the screen (phone/laptop) or printed surface (can/poster).
3. **Style the scene** — pick a background color and balance the ambient/directional light sliders until the shot looks right.
4. **Frame the shot** — drag to orbit and scroll to zoom around the model.
5. **Export** — click **Export High-Res** to download the current frame as a PNG.

## Project Structure

```
3d-mockup-creator/
├── public/                  # Static assets copied verbatim into the build
├── src/
│   ├── components/          # 3D canvas, mockup models, sidebar controls
│   ├── pages/               # Route-level pages (EditorPage)
│   ├── store/               # App state hook (useMockupStore)
│   ├── assets/              # Bundled media assets
│   ├── main.tsx             # Entry point: mounts <App /> into #root
│   ├── App.tsx              # Root component: mounts the router
│   ├── router.tsx           # Memory router config (single "/" route)
│   ├── index.css            # Tailwind entry, design tokens, shared utilities
│   └── App.css              # App-scoped styles
├── index.html               # Vite HTML entry
├── .oxlintrc.json           # Oxlint configuration
└── vite.config.ts           # Vite configuration
```

### Folder documentation

Each major folder has its own README with deeper notes:

- [src/README.md](./src/README.md) — source layout, boot flow, and conventions
- [src/components/README.md](./src/components/README.md) — the 3D canvas, models, and control panel
- [src/pages/README.md](./src/pages/README.md) — the editor page that wires everything together
- [src/store/README.md](./src/store/README.md) — state model and data flow
- [public/README.md](./public/README.md) — static assets

## Development Notes

- **State** — a single hook-based store (`useMockupStore`) holds all editor state; there is no external state library. See [src/store/README.md](./src/store/README.md).
- **Styling** — Tailwind utilities plus HSL custom-property tokens (`--primary`, `--border`, …) and helper classes (`gradient-primary`, `shadow-glow`, `glass`, …) defined in [`src/index.css`](./src/index.css). Components reference tokens as `hsl(var(--token))`.
- **PNG export** — works because the R3F `<Canvas>` is created with `preserveDrawingBuffer: true`, letting `exportImage()` read the framebuffer via `toDataURL`.
- **Textures** — uploaded images are loaded with `THREE.TextureLoader` and tagged with `SRGBColorSpace` so colors render correctly.
- **Linting** — keep `npm run lint` green; rules live in [`.oxlintrc.json`](./.oxlintrc.json). For type-aware lint rules in production work, see the [Oxlint rules docs](https://oxc.rs/docs/guide/usage/linter/rules).

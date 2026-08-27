# `src/components/` — UI & 3D Components

The three building blocks of the editor: the control panel, the 3D scene, and the mockup models rendered inside it.

## `Sidebar.tsx` — `Sidebar`

The left-hand control panel. Purely presentational: it receives current values and callbacks as props and owns no editor state itself.

Sections, top to bottom:

| Section          | Controls |
| ---------------- | -------- |
| Device Model     | 2×2 grid of buttons switching `modelType` (`phone` / `laptop` / `can` / `poster`), with lucide icons and an active-state highlight |
| Design (Texture) | Dashed drop-zone label wrapping a hidden `<input type="file" accept="image/*">`; hands the chosen `File` to `onUpload` |
| Scene Settings   | Background color picker (`<input type="color">`), ambient light slider (0–3, step 0.1), directional light slider (0–5, step 0.1) |
| Footer           | **Export High-Res** button triggering `onExport` |

## `MainCanvas.tsx` — `MainCanvas`

The react-three-fiber `<Canvas>` filling the space right of the sidebar.

- **Camera:** position `[0, 0, 8]`, fov 45.
- **Renderer:** `antialias: true`, `shadows`, and `preserveDrawingBuffer: true` — the last one is what makes PNG export possible.
- **Scene contents:** background `<color>` from `bgColor`, an `ambientLight` and a shadow-casting `directionalLight` (2048×2048 shadow map) driven by the sidebar sliders, `<MockupModel>`, drei `<ContactShadows>`, `<Environment preset="city">` for image-based lighting, and `<OrbitControls>` (pan disabled, polar angle clamped to 45°–120°, distance clamped to 4–12).
- **Imperative export API:** the component is a `forwardRef` exposing `CanvasRef.exportImage()`, which reads the WebGL framebuffer via `toDataURL('image/png')` and triggers a download named `` `mockup-${modelType}-${Date.now()}.png` ``. `EditorPage` holds the ref and calls it from the sidebar's export button.

## `Models.tsx` — `MockupModel`

Renders one of the four procedural mockups based on `type`, and applies the uploaded design as a texture.

- **Texture loading:** when `textureUrl` is set, `THREE.TextureLoader` loads it and marks it `SRGBColorSpace`; without an upload, models fall back to plain materials (dark screen / neutral print surface).
- **Materials:** a glossy `screenMaterial` (low roughness, metalness 0.5) for phone/laptop displays, a matte `posterMaterial` (roughness 0.8) for the can body and poster face, and a shared dark body material.
- **Idle animation:** `useFrame` bobs the whole group ±0.1 units on Y for a floating feel.

Model geometry at a glance:

| Model   | Built from | Textured surface |
| ------- | ---------- | ---------------- |
| `phone`  | `RoundedBox` body + front plane | screen plane |
| `laptop` | Base `RoundedBox` + hinged lid `RoundedBox` (tilted ~18°) | lid screen plane |
| `can`    | `cylinderGeometry` + metallic torus rims top/bottom | cylinder body |
| `poster` | Single `planeGeometry` (2.5 × 3.5) | the plane itself |

## Data flow

`EditorPage` passes store state down as props; user actions flow back up as callbacks (`setModelType`, `setBgColor`, …). See [../pages/README.md](../pages/README.md) and [../store/README.md](../store/README.md).

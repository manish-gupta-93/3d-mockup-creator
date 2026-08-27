# `public/` — Static Assets

Files in this directory are served at the site root during development and copied **verbatim** into `dist/` by `vite build`. They are not processed, hashed, or bundled — reference them with absolute paths (e.g. `/favicon.svg`).

| File         | Purpose |
| ------------ | ------- |
| `favicon.svg` | Browser tab icon; linked from `<link rel="icon">` in [`index.html`](../index.html) |
| `icons.svg`   | SVG icon sheet shipped with the project; not currently referenced from app code — available for future UI work |

## Notes

- Only put files here that must exist as-is in the final build (favicons, robots.txt, manifest, etc.). Anything imported from code belongs in [`src/assets/`](../src/assets) so Vite can fingerprint and tree-shake it.
- Replacing `favicon.svg` changes the tab icon everywhere, since `index.html` points at it by name.

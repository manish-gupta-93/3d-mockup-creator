# `src/store/` — Editor State

## `index.ts` — `useMockupStore`

A dependency-free, hook-based store built on `useState`/`useCallback`. All editor state lives in one hook instance, created by `EditorPage` and passed down as props — components never import the store directly.

### State

| Field                        | Type                                             | Default  | Purpose |
| ---------------------------- | ------------------------------------------------ | -------- | ------- |
| `modelType`                  | `ModelType` = `'phone' \| 'laptop' \| 'can' \| 'poster'` | `'phone'` | Which procedural mockup is rendered |
| `textureUrl`                 | `string \| null`                                 | `null`   | Object URL of the uploaded design image |
| `bgColor`                    | `string` (hex)                                   | `'#ffffff'` | Canvas background color |
| `ambientLightIntensity`      | `number`                                         | `1`      | Ambient light strength (slider 0–3) |
| `directionalLightIntensity`  | `number`                                         | `2`      | Key light strength (slider 0–5) |

### Actions

- `setModelType`, `setBgColor`, `setAmbientLightIntensity`, `setDirectionalLightIntensity` — plain setters surfaced to the sidebar.
- `handleImageUpload(file: File)` — wraps the file in `URL.createObjectURL(file)` and stores it as `textureUrl`; `Models.tsx` then loads it with `THREE.TextureLoader`.

### Data flow

```
Sidebar (props/callbacks) ⇄ EditorPage (useMockupStore) ⇄ MainCanvas (props)
```

### Notes

- The object URL created on upload lives for the session; it is not revoked when replaced. If upload churn becomes a concern, revoke the previous URL before setting a new one.
- When adding state, extend this hook and thread it through `EditorPage` rather than introducing a second store or context — keep the single-source-of-truth pattern.

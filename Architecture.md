# Architecture — Aftershoot RawUX prototype

> Living document. Update it in the same change as any change to files, folders, stores, data flow, dependencies, scripts or deployment (see [CLAUDE.md](CLAUDE.md), Rule 1).

## 1. Overview

A client-side single-page app. There is no backend, router, login or persistence. One React tree switches screens from a Zustand store. All UI comes from an in-repo design system built on MUI and driven by three token layers.

| Concern | Choice |
|---|---|
| Framework | React 19 + TypeScript (strict) |
| Build / dev | Vite 8 (`npm run dev`, port 5180, strict; 5173 is used by another local app) |
| UI kit | MUI (`@mui/material` v9) + Emotion, wrapped by `src/design-system` |
| State | Zustand 5 |
| Icons | Phosphor (`@phosphor-icons/react`, bundled SVG components), registered in `src/design-system/components/Icon/icons.ts` |
| Font | Geist (Google Fonts CDN, in `index.html` and `.storybook/preview-head.html`) |
| Images | `picsum.photos`, seeded (needs a network connection) |
| Component docs | Storybook 11 (`@storybook/react-vite`, CSF Factories) with addon-docs, a11y, vitest and **addon-mcp** |
| Dev inspector | LocatorJS, data-id mode: `@locator/babel-jsx` runs through `@rolldown/plugin-babel` (plugin-react v6 has no `babel` option) on the dev server only (`command === 'serve'` in `vite.config.ts`), adding `data-locatorjs-id` to JSX in `src/`. `src/locator.ts` calls `setupLocatorUI()` from `@locator/runtime`, loaded from `main.tsx` behind `import.meta.env.DEV`. Alt/Option + click an element to open its source. Neither is in the production build |
| Hosting | Static `dist/`: `vercel.json` (SPA rewrite) and `amplify.yml` are included |

## 2. Repository map

```
.
├─ index.html                  fonts, #root
├─ src/
│  ├─ main.tsx                 mounts <App/>; in dev, lazy-loads locator.ts
│  ├─ locator.ts               LocatorJS runtime UI (dev only)
│  ├─ app/                     app-level wiring (no visual components except App/ToastHost)
│  ├─ design-system/           tokens, theme, components, Storybook docs (see DesignSystem.md)
│  └─ features/                screens, composed only from design-system components
├─ .storybook/                 main.ts (addons incl. MCP; viteFinal allows hosts localhost + 127.0.0.1), preview.tsx (provider + theme toolbar), preview-head.html
├─ scripts/check-sync.mjs      docs/stories sync check (npm run check:sync, Stop hook)
├─ .claude/settings.json       Stop hook → check-sync
├─ .claude/skills, .agents/    Storybook agent skills (installed by storybook init)
├─ .mcp.json                   Storybook MCP server (http://localhost:6010/mcp)
├─ PRD.md · DesignSystem.md · Architecture.md · CLAUDE.md · AGENTS.md · handover.md
└─ vercel.json · amplify.yml
```

### 2.1 `src/app/`

| Path | Holds |
|---|---|
| `app/App.tsx` | `DesignSystemProvider` (with `mode` from `useThemeStore`), the screen switch (`home`, `copy`, `album`), always-mounted dialogs, `ToastHost`. `Workspace` is keyed on `albumSession`, so every album open starts fresh |
| `app/ToastHost.tsx` | Renders `useAppStore.toast` with the DS `Toast` |
| `app/ThemeToggle.tsx` | Sun/moon `IconButton` that flips `useThemeStore`. Used in `features/home/HomeHeader.tsx` and `features/workspace/AppBar.tsx` |
| `app/store/useAppStore.ts` | Screen, album library, open album, toast, New Album / One Click / Tether setup dialog state, `startTethered` |
| `app/store/useThemeStore.ts` | `mode: 'dark' \| 'light'` (default dark), `setMode`, `toggle`. Zustand `persist` to `localStorage` key `aftershoot-theme`: the only persisted state |
| `app/store/useImportStore.ts` | The import session: sources, folder trees, selection, filters, sort and group, destination settings and rename rule, ingest progress, saved imports (Continue cards), Finder and Create Album dialog state |
| `app/store/useWorkspaceStore.ts` | The open album: photos, tab and view, selection, ratings, flags, highlights, edits, AI run status, filter sets, panels, tile size, Before/After, undo and redo, clipboard, workspace modals |
| `app/store/filters.ts` | Pure filter logic: `FilterSet`, `applyFilterPatch` (picks vs AI exclusivity), `photoPasses` |
| `app/store/selectors.ts` | Derived-state hooks: `useRatingOf`, `useVisiblePhotos` (stacking rule), `useFilterCounter`, `useStackOf`, `useCurrentPhoto`, `useStacked` |
| `app/data/photos.ts` | `Photo` model, `generateAlbumPhotos` (duplicate stacks, verdict pattern, faces), `metaFor` (mock EXIF) |
| `app/data/albums.ts` | Bundled albums, genres |
| `app/data/mockImport.ts` | Memory cards, Finder tree, `generateImportPhotos`, capture-time formatting |
| `app/lib/hash.ts` | Deterministic hash, PRNG, `pick`, `slug`, `plural` |
| `app/lib/editFilter.ts` | Stored edits → CSS `filter` (stands in for the original WebGL shader), crop style |

### 2.2 `src/features/`

| Path | Holds |
|---|---|
| `features/home` | `HomeScreen`, `HomeHeader` (nav collapses below md), `AlbumCard` (Cull Now / Edit Now / Continue / ingesting states) |
| `features/import` | `ImportDialogs` (mounts `NewAlbumDialog`, `FinderDialog`, `CreateAlbumDialog`), `OneClickWorkflowDialog`, `CopyScreen` (header, toolbar, footer, progress) with `SourcePanel`, `PhotoArea`, `DestinationPanel` (drawers below md), `EditableName` |
| `features/workspace` | `Workspace.tsx` shell: AppBar, then [ViewBar + view] · side panel · rail. Inits the album from `useAppStore`. `contracts.ts` defines the types shared between shell and views (`RailItem`, `KeyFacesGridProps`) |
| `features/workspace/chrome` | `AppBar` (tabs, Add, Export, flags), `ViewBar` + `FilterBar` (every filter menu), `BottomBar` (grid), `Rail`, `ExportMenu` |
| `features/workspace/grid` | `GridView` (tile grid, mouse selection, scroll-into-view), `PhotoContextMenu` (shared right-click menu) |
| `features/workspace/panels` | Grid side panels: `RailPanel`, `AICullingPanel`, `CullFilterSidebar`, `KeyFacesGrid` (shared with Loupe and Survey), `DuplicatesPanel`, `AIEditingPanel`, `AIRetouchingPanel`, helpers |
| `features/workspace/modals` | Workspace modals: Export to Folder, Cull settings, Edit settings, Sync, Shortcuts, Tether setup |
| `features/workspace/hooks` | Workspace hooks: global keyboard handling, feature flags |
| `features/workspace/loupe` | `LoupeView` (canvas + duplicates strip + filmstrip + bottom bar), `LoupeCanvas` (fit/zoom/pan, edits as CSS filter, face boxes, rating frame), `Filmstrip`, `DuplicatesStrip`, `LoupeBottomBar`, `ZoomControl`, `ImageInfoCard`, `LoupeSidePanel` (switch by tool + Sync/Reset footer), `loupeRail.ts`, `useLoupeUi` |
| `features/workspace/loupe/tools` | One panel per Loupe tool: `EditPanel` + `Histogram`, `CropPanel`, `MaskingPanel`, `RetouchPanel`, `BackgroundPanel`, `ObjectRemovalPanel`, `HistoryPanel`, `TetheringPanel`, `CullToolPanel` |
| `features/workspace/survey` | `SurveyView` (compare set, keys, filmstrip, bottom bar), `SurveyCell`, `surveyLayout.ts` (≤ 2 rows, fill^0.7 score), `useSurveyUi`, `SurveySidePanel` |

## 3. Data flow

```
useAppStore ── screen / albumName / albumSession ──► App ──► HomeScreen | CopyScreen | Workspace(key=session)
     ▲                                                                      │ initAlbum(set, count, isNew…)
     │ openAlbum / addAlbum / showToast                                     ▼
useImportStore (import session) ◄── import features         useWorkspaceStore (album state)
                                                                 │
                                         selectors.ts (useVisiblePhotos, useRatingOf, counters)
                                                                 │
                                   GridView · LoupeView · SurveyView · FilterBar · panels
```

- **Edits** are stored per photo id as `edits[id]['edit:exposure'] = 12` (readout units). Prefixes: `edit:`, `crop:`, `mask:`, `retouch:`, `bg:`, `removal:`, plus `profile` and `colorProfile`. `statusOf(edits)` derives Edited / Retouched / Distraction Removed.
- **Undo**: every change goes through `record(step)` as effects `{photoId, key, prev, next}`; `key` is `rating` or an edit key. `undo` / `redo` apply prev / next and show a toast. Flags and highlights are deliberately not undoable, as in the original.
- **Sliders** hold a local draft while dragging and commit once on release, so one drag is one undo step.
- **Ratings**: a manual rating, else the AI rating once the cull is complete, else 0 (`useRatingOf`).
- **Stacking**: CULL + cull complete + at least one Cull Filter ⇒ one tile per image (`useStacked`).
- **AI runs**: `startCull` / `startAiEdit` set the status to `running`, then `complete` after `ACTION_RUN_DURATION_MS` (1400ms).

## 4. Conventions

- Features import UI only from `src/design-system` (its `index.ts`), state from `src/app/store`.
- No literal colours, spacing or font sizes in features; use the token helpers (see DesignSystem.md).
- Responsive: MUI breakpoints. Below `md` side panels become `Drawer`s (bottom sheet in the workspace); on `xs`/`sm` the workspace rail moves to a bottom bar.
- Mock data is deterministic (`hash.ts`).
- **Theming**: `useThemeStore.mode` → `<DesignSystemProvider mode>` → `data-theme` on `<html>`. Every colour is a CSS variable, so a theme switch re-renders nothing in features. `buildTokenCss()` (`design-system/tokens/index.ts`) emits, in order: L0 + typography on `:root`; dark semantic on `:root, [data-theme="dark"]`; light semantic on `[data-theme="light"]`; component tokens on `:root, [data-theme], [data-surface-area]` (so a nested `data-theme` or `data-surface-area` island re-resolves them); then the light theme-mapping block from `l1ComponentThemeOverrides.light` (`tokens/l1.components.ts`). Button and IconButton tokens are generated by `matrix()` in that file (3 roles × 5 states per variant).
- New DS component ⇒ folder `src/design-system/components/<Name>/` with `<Name>.tsx` and `<Name>.stories.tsx`, an export in `index.ts`, and an entry in DesignSystem.md.

## 5. Scripts

| Script | Does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc -b` + `vite build` → `dist/` |
| `npm run preview` | Serve `dist/` |
| `npm run typecheck` | `tsc -p tsconfig.app.json --noEmit` |
| `npm run storybook` | Storybook on :6010, `--exact-port` (MCP endpoint `/mcp`) |
| `npm run build-storybook` | Static Storybook |
| `npx storybook tools test run [--changed]` | Story tests (vitest + Playwright Chromium) with a11y checks |
| `npm run check:sync` | Docs/stories sync check |

## 6. Deploy

- **Vercel:** import the repo. `vercel.json` sets `npm run build` → `dist` with an SPA rewrite.
- **AWS Amplify:** connect the repo. `amplify.yml` runs `npm ci && npm run build` and publishes `dist`.
- Storybook can be deployed separately with `npm run build-storybook` (`storybook-static/`).

## Changelog

- 2026-12-30 — First version: stack, repo map, stores, data flow, conventions, scripts, deploy.
- 2026-12-30 — Dev server pinned to port 5180 (`strictPort`), preview to 5181, to avoid clashing with another local app on 5173.
- 2026-12-30 — Added dependency `@phosphor-icons/react`; removed the Material Symbols font link from `index.html` and `.storybook/preview-head.html`. New file `src/design-system/components/Icon/icons.ts` (icon registry). `RailItem.icon` in `features/workspace/contracts.ts` is now `IconName`.
- 2026-12-30 — Added LocatorJS (data-id mode). Dev dependencies `@locator/babel-jsx`, `@locator/runtime`, `@rolldown/plugin-babel`, `@babel/core`. `vite.config.ts` now exports a function and adds the Babel pass on `serve` only. New file `src/locator.ts`, imported from `main.tsx` in dev.
- 2026-12-30 — Theme switcher: new `app/store/useThemeStore.ts` (persisted) and `app/ThemeToggle.tsx`, wired into `App.tsx`, `HomeHeader.tsx` and `AppBar.tsx`. Token CSS emission now adds the `[data-surface-area]` component-token block and the light theme-mapping block (`l1ComponentThemeOverrides`); `l1.components.ts` generates the Button/IconButton state matrix. Storybook theme toolbar relabelled Dark (DS v2 · App) / Light (Store V3). Every feature call site moved to the DS v2 prop names (sizes, variants, `prefixIcon`, `isActive`, `size` on Dialog…).
- 2026-12-30 — Storybook moved to port 6010 with `--exact-port` (6006 clashes with another local Storybook, which also made the MCP server reach the wrong project). `.mcp.json` now points at http://localhost:6010/mcp.
- 2026-12-30 — `.storybook/main.ts` gained a `viteFinal` hook setting Vite `server.allowedHosts` to `localhost` and `127.0.0.1`, so `storybook tools test` and MCP clients that reach the dev server by IP are not blocked by Vite's host check. If stories render blank with `504 Outdated Optimize Dep`, stop Storybook, delete `node_modules/.cache/storybook` and restart.
- 2026-12-30 — New DS folder `src/design-system/components/GalleryCard/` (component + stories), exported from `index.ts`. `features/workspace/chrome/ExportMenu.tsx` now reads `useRatingOf` from `selectors.ts` to pick the Gallery preview photos.
- 2026-12-30 — `ExportMenu.tsx`: dropped the local `galleryHidden` state (the Gallery card has no dismiss any more).

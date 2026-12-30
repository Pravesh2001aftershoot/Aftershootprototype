# RawUX prototype: handover

RawUX (`rawux-proto-v1`) is a browser prototype of an Aftershoot-style photo app: import photos, cull them, edit, mask, crop, retouch, compare and export. This document describes what every screen does, how the pieces connect, and which parts are real.

It was written by reading the source at commit `486e42b` (24 Dec 2026). The app was not run while writing it, so descriptions of appearance come from the code, not from screenshots. File links are relative to the repo root.

## Contents

1. [Read this first](#read-this-first)
2. [Known issues to look at first](#known-issues-to-look-at-first), then [Running, building and deploying](#running-building-and-deploying)
3. [Code map](#code-map)
4. [App shell, screens and navigation](#app-shell-screens-and-navigation)
5. [State model](#state-model)
6. [Undo, Redo and History](#undo-redo-and-history)
7. [Sample data](#sample-data)
8. [Visual system](#visual-system)
9. [Home and import](#home-and-import)
10. [Grid workspace and culling](#grid-workspace-and-culling)
11. [Loupe (single-image view)](#loupe-single-image-view)
12. [Masking](#masking)
13. [Retouch and object removal](#retouch-and-object-removal)
14. [Survey / Compare view](#survey--compare-view)
15. [Export and share links](#export-and-share-links)
16. [Modals](#modals)
17. [Shortcuts, key bindings, speed edit and settings](#shortcuts-key-bindings-speed-edit-and-settings)

Each section ends with step-by-step flows and its own list of gotchas.

## Read this first

**What it is.** One client-side React page at `/`. There is no backend, database, login or real file access. The server only renders the page and handles errors.

**What is real and what is staged:**

| Real (computes a result) | Staged (looks right, does nothing underneath) |
|---|---|
| Edit sliders that the WebGL shader supports, tone curve, crop, histogram | AI Cull and AI Edit runs: a 1.4 s timer, then "complete". AI Retouch cannot be started from the screen |
| Masks, including AI subject, sky, background, people and object masks run in the browser | AI cull ratings: fixed or derived from a hash, not from the picture |
| Object removal by an in-browser inpainting model | Duplicates: the same photo repeated in made-up stacks |
| Face detection and grouping for Key Faces | Export, clone, rotate, delete, reveal in Finder, fullscreen, album cover: toasts or dialogs only |
| Filters, ratings, undo/redo, sync, copy and paste of edits (not masks) | Camera tethering: Capture adds the next sample photo |
| | Retouching sliders, Background Changer, AI Profiles and Presets: the choice is stored, the photo does not change |
| | Auto remove distractions: the detection is random, though the removal is real |

Each section below says exactly which controls are real.

**What survives a reload.** Ratings, slider edits, crops, the undo stack, flags, filters, imported albums and tethered captures live in memory and are lost. Mask shapes, object removals, AI mask results, key bindings and layout preferences are kept in the browser. Mask slider values are not, so a mask has no visible effect after a reload. See [State model](#state-model).

**Names that will confuse you:**

| In code | On screen |
|---|---|
| `enhance` tab | Edit & Retouch |
| `patch` tool | Object Removal |
| `spray` | Spray Can |
| `Layout = "ui1"` | "UI - 2, Separate tabs". This is the only layout in use; `oneTab` and `ui2` still exist in code |
| `UxMode = "ux2"` | The only Undo behaviour in use; `ux1` still exists in code |
| `useCullStore` | App-wide store for Home, albums, toasts and tethering, not just culling |

## Known issues to look at first

The most consequential findings. All come from reading the code; none has been reproduced in a browser, so confirm each before fixing it. Every section has a longer list.

| Issue | Effect | Where |
|---|---|---|
| Mask slider values are not saved, but masks are | After a reload, masks are listed but do nothing | [Masking](#masking) |
| Sync and Paste do not copy masks, though "Masking" is ticked by default | The target gets no masks but is marked as edited. The source's masks may roll back | [Masking](#masking), [Modals](#modals) |
| Duplicating a mask drops its slider values | The copy has no effect | [Masking](#masking) |
| Object removal is outside Undo | `Cmd/Ctrl+Z` after Remove undoes an earlier, unrelated step | [Retouch](#retouch-and-object-removal) |
| Object patches may show the original object after a reload | Removed objects could reappear | [Retouch](#retouch-and-object-removal) |
| After an Assisted cull, Grid stays filtered to AI Selections with no visible control | Photos seem to be missing | [Grid](#grid-workspace-and-culling) |
| One photo that fails to load stops the face scan | Key Faces never finishes loading | [Grid](#grid-workspace-and-culling) |
| Albums are identified by name | A second album with the same name merges into the first | [Home and import](#home-and-import) |
| Photos added to an existing album are not shown | Only the count goes up | [Home and import](#home-and-import) |
| The Color Grading wheel is mirrored top to bottom | Dragging to yellow adds violet | [Loupe](#loupe-single-image-view) |
| A single arrow-key nudge on a slider can snap back | The change is lost | [Loupe](#loupe-single-image-view) |
| `D` in Survey toggles the flag twice | The flag does not change | [Survey](#survey--compare-view) |
| Only 10 of the 58 rows that look rebindable change behaviour | Users save keys that do nothing | [Shortcuts](#shortcuts-key-bindings-speed-edit-and-settings) |
| `Cmd/Ctrl+C` always copies from the first photo of a duplicate set | The wrong photo's edits are pasted | [Modals](#modals) |

**Cannot be reached from the screen:** App Settings (the gear is commented out in [Toolbar.tsx](src/components/aftershoot/Toolbar.tsx)), the AI Retouch run and its settings dialog, the import Preview screen, album-wide object removal, and the AI Profile and Preset browse panels unless their feature flag is on.

## Running, building and deploying

| Task | Command |
|---|---|
| Install | `npm install` (`bun install` also works; both lockfiles are committed) |
| Develop | `npm run dev` (port 8080 in [.claude/launch.json](.claude/launch.json)) |
| Build | `npm run build` |
| Preview a build | `npm run preview` |
| Lint / format | `npm run lint` / `npm run format` |

There are no automated tests and no type-check script (`npx tsc --noEmit` works once dependencies are installed).

**Stack:** React 19, TanStack Start and Router, Vite 7, Tailwind CSS 4, Zustand, Radix, ONNX Runtime Web (vendored in `public/ort`). TypeScript is strict.

**Configuration to know about** ([vite.config.ts](vite.config.ts)):

- The base config comes from `@lovable.dev/vite-tanstack-config`, which already adds the React, Tailwind, path-alias and Nitro plugins. Adding them again breaks the build.
- The build targets Vercel and writes to `.vercel/output/`.
- Every response carries `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless`. The ONNX workers need these to use several CPU cores. `/assets/**` has its own rule because Vercel's built-in asset route would otherwise drop the headers and the workers would not start.
- Worker files carry a `-coi` tag in their names to defeat old cached copies. Change the tag if the worker headers change again.
- **The dev server writes into the repo.** `POST /__ai-masks/<name>` and `POST /__key-faces/<name>` save computed results to `public/ai-masks` and `public/key-faces`. New files there after a dev session are expected. The deployed site has no such endpoint.

**Size:** `public/` is about 583 MB: 404 MB of models, 141 MB of saved AI masks and 37 MB of ONNX runtime, all committed to git. Clones are slow, and the first use of an AI tool downloads its model.

**External requests:** Geist from Google Fonts, and placeholder pictures from `picsum.photos` in the import mock data and the AI profile thumbnails. Those pictures are missing offline.

**Server files:** [src/server.ts](src/server.ts) and [src/start.ts](src/start.ts) turn server crashes into a readable error page. [example.functions.ts](src/lib/api/example.functions.ts) is unused template code.

## Code map

| Path | Holds |
|---|---|
| [src/routes/index.tsx](src/routes/index.tsx) | The whole app: screen switch, `Workspace` (nearly all album state), global keys, `GridView` |
| [src/routes/__root.tsx](src/routes/__root.tsx) | HTML shell, fonts, tooltip provider, 404 and error pages |
| [src/features/import/](src/features/import/) | Home, import flow, its own UI kit and tokens. Copied from `aftershoot-web-prototype` and left in that repo's formatting so the two can be compared |
| [src/components/aftershoot/](src/components/aftershoot/) | Album workspace: toolbar, grid, filters, context menu |
| [.../panels/](src/components/aftershoot/panels/) | Grid side panels |
| [.../loupe/](src/components/aftershoot/loupe/) | Single-image view, editing, crop, masking, retouch, workers |
| [.../survey/](src/components/aftershoot/survey/) | Survey (compare) view |
| [.../modals/](src/components/aftershoot/modals/) | Cull, edit, retouch, sync and tether dialogs |
| [.../shortcuts/](src/components/aftershoot/shortcuts/) | Key bindings, speed edit, settings |
| [.../history/](src/components/aftershoot/history/) | Edit values, undo stack, History panel |
| [src/lib/faceDetection/](src/lib/faceDetection/) | Face worker and saved face results |
| [src/components/ui/](src/components/ui/) | Stock shadcn components. Only `tooltip` is used by the app |
| [docs/object-removal-discussion.md](docs/object-removal-discussion.md) | Design notes for object removal |
| [.lovable/plan.md](.lovable/plan.md) | The original one-screen plan. Out of date |

## App shell, screens and navigation

### Screen map

```
Home
├─ album card ──────────────► Album workspace
├─ New album / import ──► Copy screen ──► Create Album ──► Album workspace
└─ Tethered Shooting ───────► Tethered album (Loupe, Tethering tool)

Album workspace
├─ Cull tab ─────────── Grid | Loupe | Survey
├─ Edit & Retouch tab ─ Grid | Loupe
└─ Tether tab ───────── Loupe only (tethered albums; replaces Cull)
```

There is one URL route. `AftershootScreen` chooses what to show from `useCullStore.screen` (`home`, `copy`, `preview`, `album`). The `preview` screen and `IngestDialog` belong to a retired design option and cannot be reached. Import dialogs are mounted beside the screen, so "add photos" can open over an album.

### Opening an album

Each open increments `albumSession`, which is the React key of `Workspace`. **Reopening an album therefore starts over:** ratings, slider edits and the undo stack are rebuilt from the seed.

| Album | Starts on | Starting state |
|---|---|---|
| Bundled album | Grid, photo 15, on the tab Home asked for | Cull already "complete" in Automated mode, plus a scripted history |
| Album created this session | Grid, photo 1 | Nothing culled, but most photos still get seeded edits and past history |
| Tethered album | Loupe, Tethering tool | Empty until Capture |

### Tabs and views

- `changeTab` swaps the tool rail, reopens the panel and sets the tab's default tool. Survey exists only in Cull, so leaving Cull from Survey lands in Grid.
- Tether is Loupe-only; `G` and `Esc` do not leave it. Clicking Edit & Retouch in a tethered album always lands on Grid.
- Going from Loupe to Grid in Edit & Retouch opens the matching panel: Edit, Crop and Masking lead to AI Editing; Retouch, Background and Object Removal lead to AI Retouching.
- The last Loupe tool is remembered while the album is open.

### AI runs

`startAction` closes the dialog, sets the action to `running`, waits `ACTION_RUN_DURATION_MS` (1400 ms), marks it `complete`, then switches to the matching tab and panel. AI Edit also records one undo step that applies the chosen AI Profile to every photo. Restart sets the action back to `idle` but does not remove its results.

A completed cull unlocks AI ratings, cull filters, duplicates, Key Faces and Survey. In Grid, the cull filters appear only after an **Automated** cull. **Assisted** is meant to group photos without AI ratings; see the known issues for how it differs.

### Selection

| State | Meaning |
|---|---|
| `selectedGridTile` | Current image (index in the album) |
| `dupState` | Which photo of that image's duplicate stack is shown |
| `activePhoto` | The two combined into one photo ID |
| `gridSelection` | Multi-selection. Holds image indexes when duplicates are stacked and photo IDs when they are not |

Clicking selects one, Cmd/Ctrl-click toggles, Shift-click selects a range from the current photo. If a filter, rating, flag or edit hides the current photo, the selection moves to the next visible photo, or the previous one if there is none. Hidden photos also leave the multi-selection.

### Global keys handled in the route

These are ignored while typing, while a dialog is open and while a speed-edit key is held. The full key list, including rebindable keys, is in the shortcuts section.

| Key | Action |
|---|---|
| `Cmd/Ctrl+Z`, `Shift+Cmd/Ctrl+Z` | Undo, Redo |
| `Cmd/Ctrl+C`, `Cmd/Ctrl+V` | Copy, paste edits |
| `0`–`5` | Rate: the selection in Grid, the current photo in Loupe and Survey |
| `←` `→` | Previous, next visible photo |
| `↑` `↓` in Grid | Move one row |
| `Shift`+arrows in Grid | Grow or shrink the range |
| `Alt+↑` `Alt+↓` in Grid | Move one screenful |
| `Cmd/Ctrl+A` | Select all visible photos |
| `\` in the Edit & Retouch Grid | Before / After for all tiles |

Clicking a button never takes keyboard focus (a document-level `mousedown` handler prevents it), so keys keep driving the app. This also means a click does not blur a focused text field in the usual way.

### Shareable links

The address bar follows you 150 ms after each move, for example `/?album=seaside-wedding&tab=edit&view=loupe&tool=masking&photo=15`.

| Parameter | Values |
|---|---|
| `album` | Slug of the album name |
| `tab` | `cull`, `edit` |
| `view` | `grid`, `loupe`, `survey` |
| `tool` | `editing`, `crop`, `masking`, `retouching`, `background`, `object-removal`, `history` |
| `photo` | 1-based position |
| `duplicate` | 1-based position in the stack, only when above 1 |

Links carry a place, never edits. Only bundled albums can be linked; new and tethered albums clear the address. An unknown album opens Home, and unknown values are dropped. Navigation replaces the URL, so the browser Back button does not step through views.

## State model

There is no single store. Knowing which one owns a value saves the most time:

| State | Owner | After a reload |
|---|---|---|
| Screen, albums, toast, tethering | `useCullStore` (Zustand) | Lost |
| Import flow | `useImportStore` (Zustand) | Lost |
| Ratings, sliders, crop, undo stack | `useAlbumHistory`, React state in `Workspace` | Lost |
| View, tab, selection, AI run status, flags, highlights | React state in `Workspace` | Lost, apart from what the URL holds |
| Filters | [photo-filters.ts](src/components/aftershoot/photo-filters.ts) | Lost; also reset when an album opens |
| Mask shapes and object removals | [mask-store.ts](src/components/aftershoot/loupe/mask-store.ts) | Kept |
| Mask slider values | `useAlbumHistory` | Lost |
| A value while it is being dragged | `live-preview` and `crop-draft` | Not applicable |

**Browser storage keys:**

| Key | Holds |
|---|---|
| `rawux.masks.v1` | Masks |
| `rawux.maskUi.v1` | Masking UI settings |
| `rawux.removalScan.v1` | Object removal scan results |
| `rawux.maskVersion.v1`, `rawux.retouchVersion.v1` | Chosen design version for Masking and Retouch |
| `rawux.maskList.v1`, `rawux.maskPanel.v1`, `rawux.maskSliderOrder.v1` | Masking layout |
| `rawux.zoomPrefs.v2`, `rawux.dupStripPrefs.v1` | Zoom and duplicates strip preferences |
| `editor.keyBindings.v4`, `editor.shortcutMode.v1`, `editor.shortcutModifier.v1` | Speed-edit keys and mode |
| `imageAdjusterStudio.shortcutMapKeys` | Rebound app shortcuts |
| `editor.flags.v1` | Feature flags, switched in the ⋮ menu of the app bar |
| IndexedDB `rawux-ai-masks` | AI mask results |

To reset the prototype completely, clear the site's data in the browser.

**Why drags bypass history.** Writing to album history re-renders the album. While a slider moves, only the photo and slider rows read the preview value; history receives one final value on release. Follow this pattern for any new continuous control: use `useHistorySlider`, `useHistoryChoice`, `useHistoryToggle` or `useHistoryValues` from [album-history.ts](src/components/aftershoot/history/album-history.ts), which also provide undo and per-photo storage.

## Undo, Redo and History

There are two views of one list of steps.

**Album Undo/Redo** (`Cmd/Ctrl+Z`) covers every recorded change in order, including moving between photos and views. Entering or leaving Survey is not recorded, and neither are object removals, flags or highlights.

- Each change stores *effects*: photo, key, previous value, next value. A key looks like `edit:Light/Exposure`; slider values are track positions from 0 to 100, where 50 is zero on a plus/minus slider. No stored value means default.
- A drag is one step. A batch, such as rating 16 photos, is one step.
- A new change after Undo discards the redo steps.
- Undo goes to the photo and view of the change but keeps the current tool, and shows a white toast at the bottom centre for 2.4 s: "Undone · Highlights : -36", with "DSC03014.ARW · Editing" beneath.
- Undo never moves you to Cull or Survey; a Survey step lands in Grid.

**The Loupe History panel** ([ImageHistoryPanel.tsx](src/components/aftershoot/history/ImageHistoryPanel.tsx)) lists changes to the current photo, newest first, ending with **Original**.

| Row | Look | Click |
|---|---|---|
| Current step | Filled background | – |
| Later steps, after going back | Grey | Moves forward to it |
| Undone with `Cmd/Ctrl+Z` | Grey, struck through; tooltip "Undone — press ⇧⌘Z to redo" | Not clickable |
| Batch step | "Editing · 3 images" | Restores this photo only |

**Back to latest** appears once you go back. Changes made in Grid are left out of the panel. Clicking a step rewrites this photo's values without adding to the album stack.

**The seed.** `buildSeed` gives bundled albums a scripted session, and gives five photos in six a starting look plus 4–7 past changes. The sixth is left untouched so the Unmodified filter has photos. A seeded random generator keeps it identical on every load.

Some seeded steps are labels only. "Crop : 4 : 5" and "Mask : Subject" use the short keys `crop`, `mask`, `preset` and `flag`, not the keys the real tools use, so undoing them changes the list and not the picture.

## Sample data

| Album on Home | Photos on card | Pictures | Notes |
|---|---|---|---|
| Seaside Wedding | 144 | `src/assets/samples-3` | CC BY 2.0, **credit required**; see its [CREDITS.json](src/assets/samples-3/CREDITS.json) |
| Hong Kong & New Zealand | 140 | `src/assets/samples-2` | Public domain |
| Sample Album | 232 | `src/assets/samples` | No credits file in the repo |

Pictures repeat to fill the album. About a third of images get a stack of 2 to 16 "duplicates", which are the same picture with its own ID, rating and name. Photo names, RAW or JPG type, stacks and ratings all come from a hash of the image number, so they are stable between loads.

- [cull-data.ts](src/components/aftershoot/cull-data.ts): sample sets, picture and thumbnail lookup, category counts.
- [duplicates.ts](src/components/aftershoot/duplicates.ts): album size, stacks, IDs, names. A duplicate's ID is `1,000,000 + image × 1000 + position`.

To add a bundled album: add the pictures, make 512 px copies in `src/assets/thumbs/<set>`, add the set to `SAMPLE_SETS` and `SET_DIRS` in the same order (listing portrait photos by index), then add it to `ALBUM_SHAPES` in [mockAlbums.ts](src/features/import/data/mockAlbums.ts).

## Visual system

There are two styling systems, and they do not share tokens.

**Album workspace.** Tailwind classes with literal colours. The shell is `#1a1a1a` with `neutral-300` text at 13 px in the default sans font. The shadcn variables in [styles.css](src/styles.css) are a light theme that only the tooltip, 404 and error page use.

**Home and import.** Their own tokens in [tokens.css](src/features/import/styles/tokens.css) and Geist, scoped to `.as-import`. Because menus open on `<body>`, the class `as-import-body` is added to `<body>` while these screens or dialogs are open. The workspace also reads that class to pause its shortcuts.

**Motion.** Each rail icon has its own hover animation in `styles.css` (scissors snip, camera shutter, eraser scrub and so on), then fades from outline to filled. Selected icons stay filled. Icon animations are turned off under `prefers-reduced-motion`. Tooltips open with no delay.

**Focus.** Focus outlines are removed from buttons, sliders, switches and checkboxes. This was deliberate for arrow-key browsing, but keyboard users cannot see where they are.

**Icons.** Lucide, Phosphor and custom SVGs are all in use.

**Screen size.** This is a desktop layout with no mobile version.

## Home and import

This section covers everything from the moment the app opens until an album opens in the workspace: the Home screen, the New Album dialog, choosing sources, ingesting, and creating the album. All of it lives in [src/features/import](src/features/import).

Nothing here touches the real disk, a real camera or a real memory card. Sources, file lists, copy progress and ejecting are simulated in memory. Navigation, selection, filtering, sorting, naming rules and album creation do work.

### How it is wired together

#### Mounting

[index.tsx](src/routes/index.tsx) (`AftershootScreen`) is the only route screen. It reads `screen` from `useCullStore` and shows:

| `screen` | What renders |
|---|---|
| `home` (initial) | `HomeScreen` |
| `copy` | `CopyScreen` |
| `preview` | `PreviewScreen` (not reachable today, see "Design options") |
| `album` | `Workspace`, the cull and edit app (see the later sections) |
| `start` | Nothing. It exists in the type only |

Six components are always mounted beside the screen, album included, and show themselves from store state: `NewAlbumModal`, `IngestDialog`, `FinderDialog`, `CreateAlbumModal`, `OneClickWorkflowModal` and `ToastHost`.

- Import UI is wrapped in the `.as-import` class, and full screens also in `.as-import-screen`. `useImportBodyStyles` adds `as-import-body` to `<body>` while a non-album screen, an import dialog or the One Click dialog shows, so menus and tooltips portalled to `<body>` get the same font and colours.
- Outside an album the URL is reset to `/` with no search parameters. A shared link whose `album` slug matches an existing album opens it directly, with a plain `#1a1a1a` screen in the meantime. A slug that matches nothing lands on Home. After a page load only the three bundled albums exist, so only those can be linked.
- A global `mousedown` handler stops clicks from moving keyboard focus onto buttons (or `role="button"` elements).

#### Handover to the workspace

`openAlbum(name, section)` in [useCullStore.ts](src/features/import/store/useCullStore.ts):

1. Clears the photo filters.
2. Activates the album's photo set (`setSampleSet`) and sizes the album to its `photoCount` (`setAlbumSize`).
3. Sets `screen: 'album'`, `albumName`, `activeSection`, `isAlbumNew` and `isAlbumTethered`.
4. Increments `albumSession`. `Workspace` is keyed on it, so each opening starts a fresh workspace.

`section` is `cull`, `edit` or `retouch`: Cull opens the Cull tab; Edit and Retouch open the Edit & Retouch tab, with Retouch starting on its own panel. `isNew` tells the workspace the album was created in this session, so it starts with nothing culled, rated or edited. Other albums open on the seeded demo history.

The workspace comes back in two ways, both in its app bar: the **Home** icon calls `goHome`, and **Add** calls `openNewAlbum(albumName)`, which opens the New Album dialog over the album in "add to this album" mode.

#### Design options

The code carries three design variants, selected by `designOption` in `useCullStore`. It is fixed at **3** and nothing sets it. Many code comments still say "Option 1" or "Option 2".

| Option | Flow | Status |
|---|---|---|
| 1 | Copy screen with pill toolbar and plain section headers | Shares the copy screen with option 3; its own toolbar and headers never render |
| 2 | Ingest dialog first, then the Preview screen | Never runs |
| 3 | Copy screen with list/grid switch and grouped cards | **Live** |

#### State and persistence

| Store | Holds |
|---|---|
| [useCullStore.ts](src/features/import/store/useCullStore.ts) | Current screen, album list, open album, toast, One Click dialog, tethering state |
| [useImportStore.ts](src/features/import/store/useImportStore.ts) | The import in progress (sources, selection, filters, destination, progress), which dialog is open, and unfinished imports |

**Nothing in this feature is persisted.** No file under `src/features/import` uses `localStorage` or `sessionStorage`. A reload removes created albums, unfinished imports and settings, and returns to the three bundled albums.

Within one page load:

- Ending a session clears sources, selection, hidden folders, file types, sort, grouping and collapsed groups (`removeSession`).
- Destination settings, `viewMode` and the image-sharing checkbox carry over to the next import. `beginSession` resets only the rename start number, to `001`.

### Home screen

[HomeScreen.tsx](src/features/import/components/Home/HomeScreen.tsx), [HomeHeader.tsx](src/features/import/components/Home/HomeHeader.tsx), [AlbumCard.tsx](src/features/import/components/Home/AlbumCard.tsx)

**Purpose.** The library: every album, with its next step. It is the first screen, and is also reached from the Home icon in the album or import screens. It is left by opening an album or starting an import.

**Layout.** A full-height column: header, toolbar row (12px/20px padding), then a scrolling album grid with `repeat(auto-fill, minmax(240px, 1fr))` columns and 20px gaps.

#### Header

| Control | Behaviour |
|---|---|
| Aperture logo, `FOUNDERS` badge (rainbow outline) | Decorative |
| Home (active, filled icon), AI Profiles, Marketplace | No action |
| Chat (green dot), Tutorials, Settings, Upgrade (yellow bolt), More | No action, and no tooltips |
| Avatar, 28px circle with "S" | Not a button |

These look enabled and highlight on hover, but have no click handlers.

#### Toolbar

| Control | Behaviour |
|---|---|
| Grid view | Shown active; no handler |
| List view, "Date Created" dropdown, Search albums, Deleted albums | 50% opacity and `inert`: no hover, click or focus |
| **New Album** (primary, plus icon) | Opens the New Album dialog. While an ingest is running, shows the toast "Wait for the ingest to finish first" instead |

#### Album card

The cover has a 257:169 ratio, 8px radius and a photo-count badge (20px high, top left). Hovering the cover adds a 1px grey outline. Below it are the name (one line, truncated) and an action button. Clicking the cover or the button does the same thing; the name is not clickable.

| Album state | Button | Opens |
|---|---|---|
| Bundled, or created by import | **Cull Now** + caret | The album on Cull |
| Tethered | **Edit Now** + caret | The album in Edit & Retouch / Tether |
| Unfinished import | **Continue**, no caret | The copy screen, as it was left |
| Being ingested | No button; shows `done / total` | The running import |

- The caret half ("More actions") has no handler.
- An ingesting card dims its cover (85% scrim) and shows a 48px spinner with "Ingesting in progress".
- With no cover image the card shows an image icon and "Add Photos". Only tethered albums reach this state, because albums with zero photos are not listed.
- A tethered album's badge shows its capture count instead of `photoCount`.
- A new album being ingested has no record yet, so Home draws a temporary card first in the grid. If its name matches an existing album, progress is drawn on that existing card instead.
- There is no empty-library state, because the bundled albums are always present.

Bundled albums, from [mockAlbums.ts](src/features/import/data/mockAlbums.ts), in display order:

| Name | Photos shown |
|---|---|
| Seaside Wedding | 144 |
| Hong Kong & New Zealand | 140 |
| Sample Album | 232 |

New albums are placed first.

### New Album dialog

[NewAlbumModal.tsx](src/features/import/components/Import/NewAlbumModal.tsx), [AlbumNameField.tsx](src/features/import/components/Import/AlbumNameField.tsx)

**Purpose.** Name the album and choose how photos arrive.

**Reached from** New Album on Home, or Add in an open album. **Left by** X, Escape, clicking the backdrop, or choosing a route in. The dialog is 988px wide with a near-black fill and 24px radius.

**Album name.**

- For a new album, an underlined 300px field opens focused, with the placeholder "Enter Album Name" and an 80-character limit.
- Enter or blur turns it into plain text with a pencil; clicking that edits it again. Empty shows "Untitled Album", which is also the name used if none is typed.
- When adding to an existing album, the name is read-only with no pencil.

| Area | Copy | Action |
|---|---|---|
| Main area, 320px high | "RAW / JPEG / TIFF" / "Import your albums to cull, edit, and retouch with AI" | Opens the Finder dialog (`import`). Photos are used **in place**, not copied. Artwork goes from 63% to 85% opacity on hover |
| Card row, 64px high | "or [SD card] Ingest Images from a memory card" | Opens the ingest menu at the pointer (centred on the row for a keyboard press) |
| Tethered Shooting, green dot | "Live capture with real-time edits" | Starts a tethered album. Works with Enter and Space |
| Edit Lr / C1 Catalog | "Edit your existing Lr/C1 catalogs with AI" | Not built; not clickable |

The main area looks like a drop zone, but there are no drag-and-drop handlers.

#### Ingest menu

| Entry | Behaviour |
|---|---|
| Select all · 3 of 3 | Ticks or clears all cards; menu stays open |
| Nikon D7200 · 100 photos | Toggle; menu stays open |
| Canon 720D · 50 photos | Toggle |
| Sony A7 IV · 67 photos | Toggle |
| Import 3 cards · 217 photos | Starts a copy session, one source per ticked card. With none ticked it reads "Select a card to import" and does nothing |
| Choose Folder... | Finder dialog, single folder (`copyFolder`) |
| Choose Files... | Finder dialog, files only (`copyFiles`) |

All cards are ticked again each time the menu opens. The code has a simpler one-card menu, unused while the mock lists three cards.

#### Tethered Shooting

`startTetheredShooting` uses the typed name, or "Tethered Session". It adds the album if the name is new, marks it tethered and opens it straight away, skipping the import and Create Album. The first time in a page load, the workspace's tether setup dialog opens too. Capture settings and shots also live in `useCullStore`; their UI is part of the workspace.

### Finder dialog

[FinderDialog.tsx](src/features/import/components/Import/FinderDialog.tsx), data in [mockImport.ts](src/features/import/data/mockImport.ts)

**Purpose.** A stand-in for the macOS file picker. Every folder and file is mock data.

**Layout.** 700 × 420px, stacked above other dialogs. Top bar with Back (disabled at the top level), the location name, and the word "Search" (plain text). A 168px sidebar lists **Favorites** (Desktop, Documents, Downloads, Pictures) and **Locations** (Macintosh HD, NIKON D7200, CANON 720D, SANDISK, Photo SSD; all but the first carry an eject glyph, which is not a control). The main list has Name and Kind columns.

| Mode | Opened from | Starts at | Selection |
|---|---|---|---|
| Mixed (`import`) | New Album main area | Pictures | Click selects one item; Cmd, Ctrl or Shift-click adds or removes |
| One folder (`copyFolder`, `addFolder`) | Choose Folder..., Add Folder | NIKON D7200 / Pictures | Click selects or clears one folder; images are disabled |
| Files (`copyFiles`, `addFiles`) | Choose Files..., Add Files | NIKON D7200 › DCIM / Pictures | Each click toggles a file; clicking a folder does nothing |

- Double-clicking a folder opens it in every mode. Double-clicking a photo imports it at once, in mixed mode only.
- Shift-click does not select a range.
- Documents such as `Shot list.pdf` are always disabled.
- Moving to another folder clears the selection.
- Folders with no defined contents show 10 to 19 generated `.NEF` and `.JPG` names, the same every time.
- Escape, Cancel or the backdrop closes only the Finder, returning to whatever is under it.

**Import button label:**

| Selection | Label |
|---|---|
| Mixed mode, nothing | "Import" (takes the current location as a folder) |
| Files mode, nothing | "Import", disabled |
| One / several files | "Import File" / "Import 2 Files" |
| One / several folders | "Import Folder" / "Import 3 Folders" |
| Files and folders | "Import 5 Items" |
| Folder mode, nothing / one | "Import this Folder" / "Import Folder" |

**What a pick becomes** (`completeFinder`):

| Pick | Result |
|---|---|
| Mixed, photos only | In-place session, no copy screen: straight to Create Album (or straight into the album when adding) |
| Mixed, any folder | In-place copy screen, one source per folder plus one for loose files |
| Choose Folder / Files | Copy session on the copy screen |
| Add Folder / Files | Joins the current session |

NIKON D7200 itself, or its DCIM folder picked from that level, becomes the mock memory card. Any other folder gets 14 to 39 generated photos in a standard tree (`Selects`, `Old Shoot/Test`, `Edited`). These do not match the files listed in the Finder. Paths under `/Volumes/` count as external drives; everything else as this computer.

**Duplicate checks** apply when adding to a running session. A folder is refused if a source has the same name. Files are compared by path, and are skipped if already present or inside an added folder. The unused `add` mode has the same checks.

| Toast | When |
|---|---|
| "Added Exports · 20 photos" | Added |
| "Added 2 files from Exports · 2 photos · 1 already added" | Some files skipped |
| "Exports is already a source" | Folder or card already there |
| "That photo is already a source" / "Those photos are already sources" | Every file already there |

### Copy screen

[CopyScreen.tsx](src/features/import/components/Import/CopyScreen.tsx)

**Purpose.** The main import screen: review sources, choose photos, set the destination, then ingest and create the album. It has two modes, set when the session starts (`isInPlace`):

| | Copy mode | In-place mode |
|---|---|---|
| Started by | Memory cards, Choose Folder, Choose Files | New Album main area with at least one folder |
| Destination panel | Shown | Hidden |
| List view | Available, and the initial default | Not available; always grid |
| Grid columns | 3 | 4 |
| Primary button | Ingest & Create Album | Create Album |

**Layout.** Header; then Source panel (300px), photo area (fills), Destination panel (344px, copy mode only); then a footer (32px content height plus 8px padding).

#### Header

[ImportHeader.tsx](src/features/import/components/Import/ImportHeader.tsx), [EditableAlbumName.tsx](src/features/import/components/shared/EditableAlbumName.tsx)

| Control | Behaviour |
|---|---|
| Home | Leaves the import (see "Leaving and resuming"). Stays available while ingesting |
| Album name + pencil | Click to edit in place; Enter or blur finishes. Truncates at 144px. Read-only when adding to an album. No length limit |
| Chat, More | No action |

#### Source panel

[SourceCard.tsx](src/features/import/components/Import/SourceCard.tsx), [AddSourceButton.tsx](src/features/import/components/Import/AddSourceButton.tsx)

Ingested sources come first, then pending ones. Each card has an icon for its kind (SIM card, hard drive or laptop) and a name. Hand-picked files show the folder they came from.

**Pending source.** A folder tree with 24px rows: caret, 12px checkbox, name, count. Only the root starts open. Cards are rooted at "DCIM" and picked files at "Files".

- The checkbox controls whether a folder's photos appear in the grid (`hiddenIds`). Unchecking removes and deselects them; checking again shows and selects all of them, losing any earlier hand-made selection. A dash means part of the folder is shown.
- Counts show everything on the source, whatever the file-type filter or selection.

| "⋮" menu | Behaviour |
|---|---|
| Show in Finder | Toast "Opens Finder at {path}" |
| Remove (red) | Removes the source without asking. Toast "Removed {name}" |
| Include subfolders (checkbox, on by default) | Off leaves out photos in subfolders. Not offered for picked files |

**Ingested source.** One line, "Ingested • {destination folder}", with the count and a green seal. Cards and external drives also get an Eject button: toast "{name} ejected. Safe to remove.", then disabled with the tooltip "Ejected". It has no options menu, so it cannot be removed.

**Add Source** is full width and sticks to the bottom of the list. Its menu opens at the pointer:

| Entry | Behaviour |
|---|---|
| CANON 720D, SANDISK | Adds that mock card (50 and 67 photos) |
| Add Folder | Finder, `addFolder` |
| Add Files | Finder, `addFiles` |

#### Photo toolbar

[ImportToolbar.tsx](src/features/import/components/Import/ImportToolbar.tsx), `ListToolbar`

| Control | Behaviour |
|---|---|
| Checkbox | Selects or deselects every photo shown. Dash when partly selected; disabled with no photos |
| Selection menu | All, None, Invert Selection, and Images Locked in Camera, which selects only the "locked" photos |
| List / Grid | Copy mode only. Choosing List while ungrouped switches grouping to Source |
| Filter (funnel) | RAW and JPEG/TIFF checkboxes, both on. Turning off the last one is refused: "Keep at least one file type". The menu closes after each choice |
| Sort | SORT BY Capture Time (default) or File Name. ORDER Oldest First / Newest First, or A to Z / Z to A |
| Group By: | None, Source (default), Capture Date. None is not offered in list view |
| Count, right | Image icon and "selected / total" of the photos shown |

"Locked in camera" is made up: `isRatedInCamera` picks about a quarter of photos from a hash of the photo id. Capture time sorts by day, then file order.

#### Photo area

[ImportPhotoGrid.tsx](src/features/import/components/Import/ImportPhotoGrid.tsx), [PhotoTile.tsx](src/features/import/components/Import/PhotoTile.tsx)

Every photo starts selected. Groups are bordered cards with a 34px dark header: collapse caret, checkbox for the whole group, title (cards add "/ DCIM"), and "{selected} / {total} photos". Date groups read like "Sat, Oct 3, 2026". Collapse state is kept for the session. Ungrouped photos in grid view run edge to edge with no header.

- **List row**, 32px: checkbox, file name, capture time (`3 Oct, 2:14 PM` style; the time is made up), size. Lighter fill on hover.
- **Grid tile**: file name and checkbox above a 3:2 thumbnail, which fits inside without cropping. Selection changes the fill and checkbox, never the border.

| Gesture | Result |
|---|---|
| Click a row or tile | Toggles it |
| Shift-click | Applies the clicked item's new state to the range from the last one toggled, across groups and in screen order |
| Click its checkbox | Toggles that photo only; Shift is ignored |
| Space or Enter on a focused item | Toggles; with Shift, a range |

There is no drag selection, Cmd+A or larger preview.

| Empty state | When |
|---|---|
| "No Photos to Show": "Check a folder in the Source panel, or turn on more file types, to see photos." | Pending sources exist, but folders or filters hide everything |
| "Everything Is Ingested": "Add another card or folder in the Source panel." | All sources are ingested, and the filter hides all their photos |
| "No Sources": "Add a card or folder in the Source panel." | Every source was removed |
| "No File Types Selected" | Unreachable: one type is always on |

#### Destination panel

[DestinationPanel.tsx](src/features/import/components/Import/DestinationPanel.tsx), [MultipleCardsBanner.tsx](src/features/import/components/Import/MultipleCardsBanner.tsx)

**Settings form** (`DestinationForm`), shown until something has been ingested:

| Field | Default | Options and rules |
|---|---|---|
| Working Directory | `~/Pictures/Client Preview` | Four fixed paths, plus "Choose Folder...", which only shows the toast "Opens a system folder picker" |
| Organize | By Original Folders | Into One Folder, By Original Folders, By Date |
| Create Subfolder | On, "Eric & Mara Wedding" | Free text; hidden when off |
| Create Backup | On, `~/Pictures/Client Preview` | Same paths; hidden when off |
| Rename Photos | On, Number + Text | Number + Text, Text + Number, Date + Number, Original + Text. Fields hidden when off |
| Start at | `001` | Digits only, up to 6 |
| Text | Empty, placeholder "e.g. Mara-Wedding" | Spaces become hyphens |

An example line updates live, e.g. "Ex: 001_Mara-Wedding.NEF, 002_Mara-Wedding.NEF". Naming rules, in [importPhotos.ts](src/features/import/lib/importPhotos.ts):

- Parts are joined with `_`, and empty parts are left out.
- Numbers are padded to the typed width, with a minimum of 3 digits.
- "Date + Number" always uses `20261003`, whatever the photo's date.
- Numbering continues across sources and into the next ingest. A RAW and its JPEG get different numbers.

Organize and backup change nothing beyond being repeated in the summary. Renaming does change the names shown in the grid.

**Last Used Settings** (`DestinationSummary`) replaces the form after an ingest, and lists the latest ingest's directory, organize, backup (if any) and rename pattern. Clicking a path shows "Opens the working directory in Finder" or "Opens the backup directory in Finder". **Change** returns to the form; it is disabled until new photos are waiting, with the tooltip "Add a source to change Ingest Settings". While editing, **Use Last Settings** goes back to the summary, but does not undo edits already made.

A blue banner at the bottom always reads: "Using multiple memory cards?" / "You can add and ingest cards one by one into the same album."

#### Footer

| Control | Behaviour |
|---|---|
| Share images to help improve Aftershoot | Checkbox, on by default. Stored but not used |
| Hint | "Select photos to ingest" (or "Select photos to add" in place) when nothing is selected |
| **Ingest & Add Source** (copy mode only) | Ingests the selection and stays on the screen. Disabled when nothing is waiting, with the tooltip "Add another source to ingest again" |
| **Primary** | See below. Disabled when no photos would go in |

| Primary label | Situation |
|---|---|
| Ingest & Create Album | Photos are waiting to be copied, or nothing is selected in copy mode |
| Create Album | In place, or everything chosen is already ingested |
| Ingest & Add to Album / Add to Album | The same two cases, adding to an existing album |

#### Ingest progress

[CopyProgress.tsx](src/features/import/components/Import/CopyProgress.tsx), `runCopy` in the import store

The footer becomes "Ingesting 40 of 217 photos", an estimate, a 4px blue bar and **Cancel**. Everything else except Home is dimmed to 50% and blocked.

- Progress ticks every 60ms in steps of about 1/45 of the total, then waits 350ms. Runs take up to about 4.5 seconds; a small folder takes about 1.
- The estimate ("About 28 sec left", "About 2 min left") assumes 95 photos per 26 seconds, so it is much longer than the simulation.
- Cancel shows "Ingest cancelled". Nothing is marked as copied, and all sources stay pending.
- There is no failure state (disk full, card removed, unreadable file).

On completion (`markCopied`), each source keeps **only the photos that were selected and passed the file-type filter**. The rest disappear from the session, and a source with none selected disappears completely. "Ingest & Add Source" then shows "{n} photos ingested". Ingested photos can still be deselected, which keeps them out of the album.

### Create Album dialog

[CreateAlbumModal.tsx](src/features/import/components/Import/CreateAlbumModal.tsx)

**Purpose.** The last step for a new album: what it is and where to start. It never appears when adding to an existing album. 540px wide; X, Escape and the backdrop close it.

| Control | Behaviour |
|---|---|
| "Create Album" title with "{n} photos" | |
| Genre, "Select a genre" | Required. Ten options from [genres.ts](src/features/import/data/genres.ts), each with an icon: Weddings, Engagements, Portraits & Headshots, Family Portraits, School Portrait, Newborn Photography, Sports Photography, School Events, Boudoir Photography, Other |
| "What do you want to do": **Cull**, **Edit**, **Retouch**, **One Click** | Required, choose one. 92px cards; the chosen one has a lighter fill and inset ring |
| "Auto Flag photos that are:" Rated (off), Locked (on) | Not connected to anything |
| **Create Album** | Disabled until a genre and a mode are chosen |

Hovering or focusing a mode card plays one 800ms animation: the icon swells to 108% and three rays flick out. It is skipped under `prefers-reduced-motion`. One Click has an orange gradient label. The descriptions ("Pick the keepers" and so on) are only in each card's `aria-label`.

`finishAlbum` then adds the album, opens it, shows "Album created" and clears the session.

| Mode | Opens on |
|---|---|
| Cull | Cull |
| Edit | Edit & Retouch |
| Retouch | Edit & Retouch, retouch panel |
| One Click | Cull, with the One Click Workflow dialog on top, set to the chosen genre |

The album shows larger versions of the first 60 imported photos (`sampleSetFor`). Bigger albums keep their true count and repeat those pictures. Genre is not saved with the album.

### One Click Workflow dialog

[OneClickWorkflowModal.tsx](src/features/import/components/shared/OneClickWorkflowModal.tsx)

**Reached from** Create Album with One Click chosen, or One Click in the workspace rail, Loupe and Survey. 540px wide; X, Escape and the backdrop close it.

| Step | Summary text |
|---|---|
| Culling | Auto Target • Standard |
| Editing | Tropical Sorbet • AI Crop • AI Straighten • AI Mask |
| Retouching | Subject Sync |
| Export | Export to Folder |

Each step has a pencil (toast "Opens {step} settings") and a switch, all on at each opening. The Genre dropdown starts on the requested genre, or Weddings; it does not change the steps. **Start Now** is disabled when all steps are off. It closes the dialog and shows "One Click started". No processing happens.

### Leaving and resuming an import

Home in the copy screen calls `leaveImport`.

| Situation | Result |
|---|---|
| New album, photos selected or ingested | Saved as a **Continue** card. Photos that were only selected, not yet ingested, count too |
| New album, nothing selected | Discarded without a message |
| Adding to an existing album | The photos join that album immediately, including ones never ingested, with no message |
| Ingest running | It carries on; Home shows its progress card |

- A saved import never merges with an album of the same name: it becomes "{name} 2", "{name} 3" and so on.
- **Continue** restores sources, selection, hidden folders, filters, sort, grouping, collapsed groups, destination and name. The card is removed from Home while the import is open.
- `savedImports` is held in memory only.
- When "Ingest & Add Source" finishes while the user is on Home, the import becomes a Continue card. When "Ingest & Create Album" finishes there, the Create Album dialog opens over Home.

### Toasts

[ToastHost.tsx](src/features/import/components/shared/ToastHost.tsx), used by the whole app. One light toast at a time, bottom centre, 24px from the edge. A new one replaces the old. It lasts 2.6 seconds, or 5 seconds with an action button such as Undo. The workspace can place it over the Loupe canvas (`toastAt: 'canvas'`); import always uses the screen.

### Built but not reachable

| Item | Why |
|---|---|
| [IngestDialog.tsx](src/features/import/components/Import/IngestDialog.tsx) | Mounted, but only `designOption` 2 opens it. A 700px dialog with Source and Destination side by side, buttons "Ingest & Add Source" / "Ingest & Create Album", then "Review Photos" / "Create Album" |
| [PreviewScreen.tsx](src/features/import/components/Import/PreviewScreen.tsx) | Only option 2 sets `screen: 'preview'`. A four-column review of ingested photos with Create Album in the header |
| `GridToolbar` in ImportToolbar.tsx | Used by options 1 and 2: file-type pills, Select All / Deselect All. It is the only user of `Pill` |
| `SectionHeader` in ImportPhotoGrid.tsx | Used by options 1 and 2 |
| Finder modes `add`, `importFolder`, `importFiles` | Handled, never requested |
| Store actions `togglePhoto`, `toggleSourceEnabled`, `openIngest` | Never called |
| Album action `edit` | Set only for tethered albums |
| `public/import/dot-blue.svg` | Not referenced |

### Design tokens and UI kit

Colours, spacing and type are CSS variables in [tokens.css](src/features/import/styles/tokens.css), read in TypeScript through [ui-kit/tokens](src/features/import/ui-kit/tokens). Scoped global rules are in [import.css](src/features/import/styles/import.css), imported by `src/styles.css`. Unlike the Tailwind workspace, this feature is styled inline from these tokens.

| Role | Token | Value |
|---|---|---|
| App background | `--ui-surface-0` | `#181818` |
| Panels, bars, standard dialogs | `--ui-surface-1` | `#1c1c1c` |
| Raised blocks, menus, Finder | `--ui-surface-2` | `#242424` |
| Controls, selected tile | `--ui-surface-3` | `#303030` |
| New Album dialog | `--ui-surface-dialog` | `#111111` |
| Primary / hover | `--ui-surface-primary` | `#2563eb` / `#3b82f6` |
| Modal scrim | `--ui-surface-transparent--overlay0` | `rgba(17,17,17,.85)` |
| Text, strongest to faintest | `--ui-type-0` to `-4` | `#ffffff`, `#e2e2e2`, `#ababab`, `#777777`, `#474747` |
| Default / subtle / active edge | `--ui-edge-6` / `-5` / `-4` | `#303030` / `#474747` / `#5e5e5e` |
| Ingested seal | `--ui-surface-selected` | `#15803d` |
| Focus | `--ui-edge-accent--default--focus` | `#8aacf5` |
| Toast, tooltip | `--ui-surface-2-inverse` | `#f6f6f6` |

- **Type:** Geist, loaded from Google Fonts. Named styles run from `heading-20` to `label-9`, applied with `textStyle()`.
- **Spacing:** 0 to 64px. **Radius:** 2, 4, 6, 8, 12, 16, 24px and full. **Strokes:** 0.5 to 1.5px.
- **Dialog widths:** 540 compact, 700 regular, 988 wide ([sizes.ts](src/features/import/ui-kit/tokens/sizes.ts)).
- **Stacking:** modal 100, menu 110, Finder 115, toast 120, tooltip 200.
- **Hover:** 0.25s fade. **Disabled:** 50% opacity. **Tooltips:** 200ms delay.

Main shared components, all exported from [ui-kit/index.ts](src/features/import/ui-kit/index.ts):

| Component | Notes |
|---|---|
| Button | primary, secondary, ghost; 24, 28 or 32px high |
| IconButton | 24px (or 20px) box, 16px icon, tooltip on by default |
| Modal | Closes on Escape and backdrop; scrolls inside itself when tall. No focus trap or `role="dialog"` |
| Menu | Portalled; flips above when there is no room; closes on outside click; Escape closes only the menu, not the dialog beneath |
| SelectField, TextField | Boxed or underlined |
| Checkbox | 16px or 12px, with a mixed state |
| ScrollArea | Draws its own scrollbar; `overlay` shows it on hover only |

The workspace also uses the kit (masking and object removal panels, `RatingChip`, `Stepper`). No component in `src` renders `TabGroup`, `ColorSwatch`, `DuplicateIcon`, `Slider`, `SliderValueDisplay`, `Switch` or `RadioGroup` from the kit. The One Click dialog draws its own switch.

### User flows

**Create an album from memory cards**

1. Home → New Album. Type a name.
2. Click "Ingest Images from a memory card". Untick any cards not wanted, then "Import N cards".
3. On the copy screen, untick folders or photos, and set the destination.
4. Click Ingest & Create Album and wait for the progress bar.
5. Choose a genre and a mode, then Create Album. The album opens in that mode.

**Ingest cards one after another**

1. Start as above, then click Ingest & Add Source.
2. The source shows a green seal; eject it if wanted.
3. Add Source → another card, folder or files. Click Change to alter settings, or keep the last ones.
4. Ingest & Create Album (or Create Album if nothing is waiting).

**Use photos where they are**

1. Home → New Album → click the main area.
2. Pick a folder, then Import. The copy screen opens without a Destination panel.
3. Select photos → Create Album → genre and mode. If only photos were picked in step 2, Create Album opens straight away.

**Add photos to an existing album**

1. In the album, click Add. The New Album dialog opens with a read-only name.
2. Choose photos by any route, then Ingest & Add to Album or Add to Album.
3. The album reopens on its last tab with "Added N photos to {name}". There is no genre or mode step.

**Leave and come back**

1. Click Home on the copy screen. The import becomes a Continue card.
2. Click Continue to return to the same state.

**Tethered shoot**

1. Home → New Album → optional name → Tethered Shooting.
2. The album opens on the Tether tab, with the setup dialog the first time.

**One Click**

1. Follow any new-album flow and choose One Click.
2. The album opens on Cull with the workflow dialog. Adjust steps, then Start Now.

### Gotchas / incomplete

**Behaviour likely to surprise**

1. **Same name merges.** Albums are identified by name. Creating an album whose name already exists (including a second "Untitled Album") adds to the existing album, and still says "Album created". Saved imports are the exception; they get a number.
2. **Added photos are not visible.** Adding to an album raises its count, but it keeps its original photo set, so the new pictures do not appear.
3. **Home commits an add.** Leaving the copy screen while adding to an album adds the selected photos without confirmation, even if never ingested.
4. **Closing Create Album on Home hides the import.** This happens after picking only photos, or when an ingest finishes on Home. The session still exists but has no card until New Album is clicked or another Continue card is opened, when it becomes a Continue card.
5. **An ingest can interrupt an album.** If the user opens another album while ingesting, Create Album opens over it on completion. When adding to an album, the app switches to that album by itself.
6. **Continue does nothing while another ingest is running,** and gives no message.
7. **Tethered Shooting from Add converts the album.** The existing album becomes tethered, and its Home badge then counts captures (0 at first).
8. **Unselected photos are dropped on ingest.** They can only be brought back by adding the source again.
9. **An emptied in-place import changes mode.** After removing every source, the next one added starts a copy session, with the Destination panel.
10. **The same card can be added twice.** "Canon 720D" (New Album) and "CANON 720D" (Add Source) are the same mock card with different names. "SANDISK" is the Sony card's photos.
11. **Edit and Retouch albums reopen on Cull.** Every album made by import gets "Cull Now" on Home, whatever mode was chosen.

**Not connected**

- Auto Flag, genre (beyond the One Click dropdown), image sharing, Organize and backup have no effect.
- Home navigation, header icons, the album card caret, and Chat and More in the import header have no action. Album search, sort, list view and trash are disabled.
- Albums cannot be renamed, deleted or duplicated from Home.
- Edit Lr / C1 Catalog, drag-and-drop, Finder search and "Choose Folder..." in the destination are not built.
- The default backup path is the same folder as the working directory, with no warning.

**Technical**

- Imported thumbnails come from `picsum.photos` and Geist from Google Fonts, so both need a network connection. There is no image-error state.
- Capture dates are always 3 or 4 October 2026.
- Every mock card's folders are named like `100NIKON`, whatever the camera brand.
- Comments refer to retired options; check `designOption` before trusting them.

## Grid workspace and culling

This section covers the album workspace in **Grid** view: top bars, tile grid, bottom bar, right panel and rail, the filter system, duplicates, ratings and flags, the right-click menu, and face detection. Loupe, Survey, Export, the settings modals and the shortcuts modal are covered elsewhere; they are mentioned here only where they share a component or state.

Wiring lives in `Workspace` and `GridView` in [index.tsx](src/routes/index.tsx). Components are in `src/components/aftershoot/`.

### What is real and what is mocked

| Area | Real | Mocked |
|---|---|---|
| Photos | Real image files for the three bundled albums | A small set of photos repeats to fill the album |
| Duplicates | Selecting, rating, flagging and editing each one separately | Grouping is a hash of the image number. Every duplicate in a set is the *same picture* |
| AI cull | A 1.4 s spinner, then ratings and verdicts appear | Verdicts come from a fixed 28-step pattern, not from the picture |
| Ratings, filters, counts, selection | Fully working | Camera model, lens, lens serial and photographer values are hashed |
| Faces and people | A real in-browser model pipeline, pre-computed for bundled albums | Placeholder counts and positions before results arrive |
| Before / After, Edited / Retouched tags | Read from the album's stored edits | Most photos start with invented "past edits" |
| AI Edit | Stores the chosen AI Profile *name* on every photo (undoable; shown in Loupe and as the "Edited" tag) | The profile does not change how photos look. Crop, straighten, masking and colour profile choices only change text |
| AI Retouch | Nothing runs | The whole panel is visual |

### Layout

```
AppBar (40px): Home | album name | Add      CULL / EDIT & RETOUCH      Export | chat | ⋮
┌──────────────────────────────────────────────┬──────────────┬──────┐
│ ViewBar (40px): Grid Loupe Survey | Sort  … filters          │      │
│ CanvasGrid (scrolls)                         │ RailPanel    │ Rail │
│                                              │ 344px        │ 52px │
│ BottomBar (40px): 3 / 144 Images …     – ▬ + │              │      │
└──────────────────────────────────────────────┴──────────────┴──────┘
```

The ViewBar and BottomBar span only the image area. The panel and rail run from the AppBar to the bottom of the window.

| Token | Value |
|---|---|
| Canvas, ViewBar, side panel | `#1a1a1a` |
| AppBar, BottomBar, rail | `#1c1c1c` |
| Menus | `#242424`, 1px `#474747` border, 8px radius |
| Text: active / resting / dim | `#e2e2e2` / `#ababab` / `#777` |
| Accent blue | `#3b5bff` (panel switches, checkboxes), `#3662e3` (filter checkboxes), `#2f55d4` (Edit button), `#2563EB` (One Click hover) |
| Base text size | 13px on the workspace; controls mostly 11–12px |

There is no responsive layout. The AppBar's left and right groups are a fixed 400px each.

#### Workspace tabs

| Tab (label shown) | Internal key | Default grid panel | Filter set |
|---|---|---|---|
| CULL | `cull` | AI Culling | `cull` |
| EDIT & RETOUCH | `enhance` | AI Editing | `edit` |
| TETHER (tethered albums only; replaces CULL) | `tether` | No grid: Loupe only | `edit` |

Switching tab (`changeTab`) resets the rail to that tab's default, opens the side panel, and swaps to that tab's filter set. Grid and Loupe stay as they are; Survey drops to Grid when you leave CULL. In a tethered album, clicking Edit & Retouch always lands in Grid.

#### Starting state per album

Albums are defined in [mockAlbums.ts](src/features/import/data/mockAlbums.ts) and sized by `setAlbumSize` in [duplicates.ts](src/components/aftershoot/duplicates.ts). `openAlbum` in [useCullStore.ts](src/features/import/store/useCullStore.ts) resets filters and picks the photo set. The figures below come from running that sizing code.

| Album | Photos | Grid images (stacks counted once) | Images with duplicates | Tiles shown at first (AI Selections) | Distinct pictures |
|---|---|---|---|---|---|
| Seaside Wedding | 144 | 47 | 16 | 31 | 36 |
| Hong Kong & New Zealand | 140 | 44 | 16 | 29 | 34 |
| Sample Album | 232 | 88 | 25 | 57 | 34 |

- **Bundled albums** open with an Automated cull already "complete", photo DSC03014 selected, and a scripted undo history that includes manual ratings on images 0–26.
- **Albums created in this session** open with nothing culled and no manual ratings. They still carry invented past edits on about five in six images.
- **Tethered albums** contain only their captures, have no CULL tab and never have duplicates. A newly started one counts as a new album, so nothing is culled. File names are `IMG_0001.CR3` / `.JPG`.
- If a new import has too few photos for made-up stacks (the generated image count is below the number of distinct pictures), stacking is off and each photo shows once.

### App bar

`AppBar` in [Toolbar.tsx](src/components/aftershoot/Toolbar.tsx). 40px high, present in every view.

| Control | Behaviour |
|---|---|
| Home icon (tooltip "Home") | Returns to the Home screen. Reopening the album starts a new session |
| Album name + pencil | **No-op.** Name truncates at 220px; the pencil brightens on hover |
| Add | Opens the import dialog for this album |
| Tab switcher | 11px uppercase, `#111` track, selected `#303030` |
| Export | See the Export section. Receives the selection size and, in CULL before AI Edit has run, an "edit first" nudge |
| Chat bubble with green dot | **No-op** |
| ⋮ (Prototype flags) | Opens the flags menu |

The Settings gear is commented out, so the App Settings dialog cannot be opened from the UI. (`onOpenSettings` is still passed in.)

#### Prototype flags menu

[FlagsMenu.tsx](src/components/aftershoot/FlagsMenu.tsx) and [feature-flags.ts](src/components/aftershoot/feature-flags.ts). 300px popover titled "Prototype flags"; closes on outside click or Esc. There is one switch:

- **Browse panels for AI Profiles & Presets**: "Clicking the underlined AI Profile / Preset / Retouch Preset value opens a browse panel beside the side panel. Off: clicking it does nothing." Off by default. Used by Loupe's Edit panel. Saved in `localStorage` under `editor.flags.v1`.

### View bar

`ViewBar` in [Toolbar.tsx](src/components/aftershoot/Toolbar.tsx). 40px high; the same bar sits above the photo in Grid, Loupe and Survey.

| Control | Shown when | Behaviour |
|---|---|---|
| Grid view | Not on Tether | Switches view (key `G`) |
| Loupe view | Not on Tether | Switches view (key `L`) |
| Survey mode | CULL tab, after a cull | Switches view (key `N`) |
| Sort | Always | **No-op**: no click handler or menu |
| Filter bar | Always | See below |

Icons are 15px; the active view has a `white/10` fill. Going Loupe → Grid in Edit & Retouch opens the panel that matches the Loupe tool: Retouch, Background or Object Removal opens AI Retouching; Edit, Crop or Masking opens AI Editing.

### Filter bar

UI: `FilterControls` in [FilterBar.tsx](src/components/aftershoot/FilterBar.tsx). Logic: [photo-filters.ts](src/components/aftershoot/photo-filters.ts). The same filters drive the grid, Loupe's filmstrip and Survey.

#### State

- There are two independent filter sets: `cull` and `edit`. Switching tab swaps sets.
- Opening defaults: CULL has Cull Filters **Highlights** and **Selected** ticked. Edit has nothing ticked.
- They live in memory only. Opening any album resets both sets. Nothing is saved across reloads.

#### Combination rules

1. Options inside one filter are **OR**. Different filters are **AND**. Inside More, options in one section are OR and sections are AND.
2. **Your picks and the AI's picks are mutually exclusive** (`updateFilters`). Ticking a flag, rating or tag clears all Cull Filters. Ticking a Cull Filter clears flag, ratings and tags. People, Image Status and More are untouched. Un-ticking never restores the other side.
3. Before a cull has run, Cull Filters are ignored even though two are ticked by default.
4. When a filter change hides the current photo, the selection jumps to the first photo still shown, and hidden photos drop out of a multi-selection. When a *rating, flag or edit* hides the current photo, the selection moves to the next shown photo, or the previous one if there is none after it.
5. If nothing matches, the grid is simply blank. There is no empty-state message; the counter reads `0 / 0 Images · 144 in album`.

#### Button and menu appearance

Triggers are 28px high, 12px text. Open or applied: `#303030` fill, `#424242` border, white text. Resting: `#a8a8a8`. Ratings, Cull Filters, Image Status and More show a white 12px count badge. Menus open under the trigger, right-aligned, max height `min(645px, 100vh − 120px)`, with an uppercase heading and an underlined **Clear**. Choices apply immediately and the menu stays open; click outside or press Esc to close.

#### Every filter

| Filter | Menu width | Options | Exact matching rule (`photoPasses`) |
|---|---|---|---|
| Picked (filled flag) | Toggle | none | The photo is in the flagged set |
| Rejected (outline flag) | Toggle | none | The photo is **not** flagged. There is no real reject state, so at first this shows everything |
| Ratings | 264px, 6 tiles | Unrated, 1–5 stars, each with a count | Current rating equals a ticked value |
| Tags | 264px, 6 colour tiles | Green, Blue, Red, Yellow, Purple, None, each with a count | Current rating equals the colour's rating: Green 5, Blue 4, Yellow 3, Red 2, Purple 1, None 0. Colours are not stored separately |
| People | 479px, 6 per row, 68px faces | Detected people, most photos first. Footer: **At least One** / **Everyone** | The person appears in the photo's sample picture. "At least One" = any ticked person; "Everyone" = all ticked people |
| Cull Filters | 213px | AI Selections (Highlights, Selected); For Review (Maybe, Blurred, Closed Eyes) | The photo's fixed AI verdict is ticked. Parent rows tick or clear all children and show a dash when mixed |
| Image Status | 213px | Unmodified, Edited, Retouched, Distraction Removed | See below. A photo can have several |
| More | 419px, 2 columns | See below, plus Image Status again (shared state) | One hashed or real value per section |

Cull Filters appear in the bar only after a cull, and **not in the CULL grid**, where the side panel holds them. In Edit & Retouch the button is present once a cull is complete and keeps its own ticks.

**Image Status** (`imageStatus`) reads the stored edits:

- *Edited*: any Edit, Crop or Masking value.
- *Retouched*: any Retouch, Background or Object Removal value, or AI Retouch complete (which cannot currently happen).
- *Distraction Removed*: any Object Removal value.
- Known gap: this reads only the album history. Masks and manual patches are kept in a separate mask store, so a photo changed only that way can still count as Unmodified. Ticked "auto remove" types and synced patches do count.
- *Unmodified*: none of the above. Every sixth image (index 5, 11, 17…) starts unmodified, as do all the extra photos in a duplicate set.

**More** sections (`moreValues`):

| Section | Options | Source |
|---|---|---|
| File Type | RAW, JPEG | Hash per image, about 2 in 3 RAW; a tethered capture's real extension. Matches the file name |
| Warnings | With Warnings, Without Warnings | With = AI verdict is Blurred or Closed Eyes (after a cull), or a detected face has closed eyes or is out of focus |
| Faces | With Faces, Without Faces | Real detection results. "Without" also covers photos not scanned yet |
| Orientation | Landscape, Portrait | Real shape of the original picture; crops are ignored |
| Duplicates | With Duplicates, Without Duplicates | Set size above 1 |
| Camera Model | Canon EOS R5, Sony A7 IV, Nikon Z6 II | Hash |
| Lens Model | EF-M 15-45mm f/3.5-6.3, RF 50mm f/1.8, FE 24-70mm f/2.8 GM, FE 85mm f/1.4 GM | Hash |
| Lens Serial | 00000d9eb0, LN1234567 | Hash |
| Photographer | Juliana, Assistant | Hash |

The badge on More counts only its own ticks, but its Clear also clears Image Status.

#### Counts

Each number answers "how many tiles would I see if I ticked only this option, keeping my other filters?" (`makeCounter`). Rating and tag counts ignore Cull Filters, and Cull Filter counts ignore flags, ratings and tags, matching rule 2. With Cull Filters on, a duplicate stack counts once; otherwise every photo counts. Image Status and More show no counts.

#### People menu before detection

Until results arrive the menu shows four placeholder people with the fixed counts 562, 560, 200 and 200, and ticking one matches a pseudo-random third of images. The trigger shows the first three faces plus `+N`. Above 18 people the list scrolls (348px) and fades at the bottom.

### Duplicates and stacking

Data model in [duplicates.ts](src/components/aftershoot/duplicates.ts).

- An **image** is a grid position (0, 1, 2…). A **photo id** is one file. The first photo of a set has the image's own number; the others use `1,000,000 + image × 1000 + k`. Use `imageOf`, `dupOf` and `dupId` to convert.
- 7 in 20 images (by hash) get a set, sized from `2,2,3,3,3,4,4,5,6,7,9,12,16`. The last set is trimmed so the photos total exactly the album's count.
- File names: `DSC03014.ARW`, then `DSC03014-2.ARW`, `-3`…

**The most important rule on this screen** is when sets collapse into one tile:

| Situation | Tiles | Selection holds |
|---|---|---|
| CULL, cull complete, at least one Cull Filter ticked | **Stacked**: one tile per image. The tile shows if *any* photo in the set passes | Image numbers |
| CULL with no Cull Filter ticked | **Flat**: every duplicate has its own tile and is checked on its own | Photo ids |
| CULL before a cull | Flat | Photo ids |
| Edit & Retouch, always | Flat | Photo ids |

So ticking a star rating in CULL (which clears Cull Filters) also un-stacks the album, and the Duplicates panel disappears.

#### Duplicates strip

[DuplicatesStrip.tsx](src/components/aftershoot/DuplicatesStrip.tsx) is used **only in Loupe** (the grid uses the panel below). It shows while photos are stacked, the AI Culling panel is open and a cull is complete.

- Compact version: 64px high, thumbnails at each photo's own crop shape. Selected: 1.5px white outline. A 3 × 20px bar under each tile shows its rating colour.
- One photo only: "No Duplicates".
- The small tab on the bottom edge collapses it ("Hide duplicates" / "Show duplicates").
- Gear menu ("Duplicate options"), saved in `localStorage` as `rawux.dupStripPrefs.v1`:

| Option | Default | Effect |
|---|---|---|
| Sort by Importance | Off | Orders by rating, highest first; ties keep shot order |
| Cycle through Duplicates | On | `,` `.` and ↑ ↓ wrap inside the set. Off: `,` `.` continue into the next image |
| Show color border | On | 5px rating-coloured frame around the Loupe canvas |

A taller, drag-resizable "default" size (120px, 64–320px) is still in the code but nothing uses it.

### Ratings, colours, flags and highlights

| Item | Where stored | Undoable | Kept after leaving the album |
|---|---|---|---|
| Star rating | Album history, key `rating` | Yes | No |
| Colour tag | Same value as the star rating | Yes | No |
| Flag | `flagged` state in `Workspace` | No | No |
| Highlight | `highlighted` state in `Workspace` | No | No |

Rating colours ([rating.ts](src/components/aftershoot/rating.ts)): 5 green `#1f7a3a`, 4 blue `#2f6dd0`, 3 yellow `#b8862b`, 2 red `#c2392f`, 1 purple `#7b3fd6`, unrated `#3a3a3a`. The Tags menu and the right-click menu use slightly different hex values for the same colours.

**Which rating shows** (`ratingOf` in `Workspace`, then [use-ratings.ts](src/components/aftershoot/use-ratings.ts)):

1. A manual rating, including the scripted ones in bundled albums.
2. If no cull has run: 0.
3. In a duplicate set: the first photo is always 5★; the rest get a hashed 1–4★.
4. Otherwise: the image's place in a repeating 28-step pattern ([cull-data.ts](src/components/aftershoot/cull-data.ts)).

**AI verdicts.** `cullLabel` maps single photos by category and set photos by their AI star value:

| Verdict | Single photo's AI rating | In a duplicate set | Per 28 singles |
|---|---|---|---|
| Selected | 5★ | 5★ (first photo) | 9 |
| Highlights | 4★ | 4★ | 6 |
| Blurred | 2★ | 2★ | 7 |
| Closed Eyes | 1★ | 1★ | 5 |
| Maybe | Unrated | 3★ | 1 |

A verdict never changes. Re-rating a photo moves it in Ratings and Tags but not in Cull Filters.

**Rating chip** ([RatingChip.tsx](src/components/aftershoot/RatingChip.tsx)): a coloured pill with five 12px stars; unfilled stars are 30% white. Click a star to set the rating; click the current top star to clear it. It changes only that photo, even when several are selected. There is no hover preview.

### Canvas grid

[CanvasGrid.tsx](src/components/aftershoot/CanvasGrid.tsx).

#### Tile

Tiles sit edge to edge with 6% white right and bottom borders and 8px padding. Top to bottom:

1. **Header (24px min):** file name (11px). On the right in CULL after a cull: a stack icon with the set size when above 1 (also shown on each tile when flat). On the right in Edit & Retouch: a palette tag ("Edited") and/or a bandage tag ("Retouched"), 24px each.
2. **Photo:** always a 3:2 box. The photo, with its crop, straightening and edits applied, is fitted inside, so portraits have space at the sides.
3. **Footer:** highlight star, rating chip, flag. The star and flag are **indicators only**, not buttons. They turn white when on.

| State | Look |
|---|---|
| Hover | 2% white fill |
| Primary (current) | 5% white fill, 1px inner ring at 60% white |
| Also selected | 4% white fill, 1px inner ring at 30% white |

#### Mouse

| Gesture | Result |
|---|---|
| Click | Select only this tile and make it current |
| ⌘/Ctrl-click | Add or remove; the last remaining tile cannot be removed. The clicked tile becomes current either way |
| ⇧-click | Select the visible range from the current tile, which stays current |
| Double-click | Open in Loupe. Ignored for 600 ms after the grid appears, so double-clicking an album on Home does not fall through |
| Right-click | Photo menu. A tile outside the selection is selected first |

There is no drag-select, drag-and-drop or empty-space deselect.

#### Keyboard in Grid

Keys marked * can be rebound in the Keyboard Shortcuts modal. Keys are ignored in text fields and while a settings, shortcuts or import dialog is open. The letter shortcuts (not arrows, digits or ⌘C / ⌘V / ⌘Z) are also ignored while a menu is open.

| Key | Action |
|---|---|
| ← → | Previous / next visible tile |
| ↑ ↓ | One row up / down |
| ⇧ + arrows | Grow or shrink the range by a tile or a row |
| ⌥↑ ⌥↓ | Page up / down by a screenful of rows |
| ⌘A / ⌘D* | Select all visible / keep only the current tile |
| 0–5 | Rate every selected photo as one undo step (0 clears) |
| D / Y | Toggle flag / highlight on the selection |
| L* / N* / G* | Loupe / Survey (CULL, after a cull) / Grid |
| /* | Show or hide the side panel |
| \ | Before / After (Edit & Retouch only) |
| ⌘C / ⌘V | Copy the current image's edit settings / paste to the selection |
| ⌘Z / ⇧⌘Z | Undo / redo across the album, with a toast. May change view and scroll to the affected tiles |
| R*, M*, ⇧F*, ⇧B*, ⇧J* | Go to Edit & Retouch, open Loupe on Crop, Masking, Retouching, Background Changer or Object Removal |
| ⌘[ ⌘], F, ⌫, ⌘' | Rotate, fullscreen, delete, clone: **toast only** |

In Edit & Retouch, holding a speed-edit key changes a slider on the current photo in any view. See the shortcuts section.

The shortcuts modal lists other culling keys that have **no handler**, including colour keys 6–9, `-`, `=`; Select `A`; Reject `X`; face scores `Q`; Spray Can `⌘K`; Export `⇧⌘E`. Rating keys work but ignore any rebinding.

#### Other behaviour

- Undo/redo in Grid scrolls the first affected tile to the top; arrow keys scroll only as far as needed.
- The grid renders every tile and relies on `content-visibility: auto`. It is not virtualised.
- A tethered album with no captures shows "Waiting for your first shot" / "Press your camera shutter or click Capture" in place of the grid, and the bottom bar is hidden. A round Capture button floats over the canvas in any tethered grid.

### Bottom bar

[BottomBar.tsx](src/components/aftershoot/BottomBar.tsx). 40px high. One component serves all three views through optional props.

In Grid:

| Control | Behaviour |
|---|---|
| Eye icon + counter | No filters: `3 / 144 Images`. With filters on: `3 / 31 Images · 144 in album`. With several selected: `3 / 31 Images · 5 selected` |
| − / slider / + | Tile size. ± moves by 10; the slider track is 88px |
| Before / After | Edit & Retouch only. Icon toggle, tooltip "Before" or "After" with `\` |

Tile size is 0–100 and starts at 55. It maps to columns (`zoomToCols`): below 17 → 5 columns, 17–49 → 4, 50–83 → 3, above 83 → 2. So most slider movement changes nothing until a threshold. Survey shares this value.

**Before** redraws every tile without edits (crops are kept) and shows a "Before" pill at the top. It returns to After when you change tab or panel.

Loupe and Survey add: image name and info button, centred rating chip and flag, "Fit" plus a zoom menu (6, 12, 25, 33, 50, 66, 100, 200, 300, 400, 800, 1600%, Fit, Fill, Persist zoom), Sync zoom, Cycle and Compare options. Zoom settings ([zoom-prefs.ts](src/components/aftershoot/zoom-prefs.ts)) are saved as `rawux.zoomPrefs.v2`: Persist zoom is on for culling and off for editing. The bar's own filmstrip and Spray Can toggles exist but no view in this section shows them.

### Right-click photo menu

[PhotoContextMenu.tsx](src/components/aftershoot/PhotoContextMenu.tsx). 240px wide, 12px text. The same menu serves grid tiles, filmstrip tiles, Loupe and Survey. In Grid (and Loupe's filmstrip) it acts on the whole selection if the clicked photo is in it; elsewhere on the clicked photo.

| Item | Key | Shown / disabled | What happens |
|---|---|---|---|
| Export Image / Export N photos ▸ | | Always | Submenu below |
| Change Stars ▸ | | Always | No stars, 1–5. A shared rating is highlighted. **Real** |
| Change Colors ▸ | | Always | Green, Blue, Yellow, Red, Purple, None. Sets the matching star rating. **Real** |
| Flag Image / Unflag Image | D | "Unflag" when all are flagged | **Real** |
| Add to / Remove from Highlights | Y | "Remove" when all are highlighted | Sets the star on the tile, with a toast. Does **not** affect the Highlights Cull Filter |
| Open in Loupe View | L | Hidden on the Loupe canvas | **Real** |
| Open in Survey Mode | N | CULL only, not in Survey; disabled before a cull | **Real** |
| Open in Fullscreen | F | Always | Toast "Open in Fullscreen" |
| Rotate Image Left / Right | ⌘[ ⌘] | Always | Toast "Rotated 1 photo left" |
| Reveal in Finder | | Always | Toast "Revealed in Finder" |
| Set as Album Cover | | Disabled for several photos | Toast "Album cover updated" |
| Edit Capture Time | | Always | Toast only |
| Report AI Issues | | Always | Toast "Report AI issues · Culling" (or Editing / Retouching) |
| Clone Image / Clone N photos | ⌘' | Edit & Retouch only | Toast "Cloned 1 photo" |
| Delete Image / Delete N photos | ⌫ | Disabled while an AI action runs | Toast "Delete 1 photo"; nothing is deleted |

Export submenu: **Export to Folder…** opens the real export dialog. **Lightroom Classic**, **Photoshop**, and **Other Apps ▸ Lightroom, Capture One, Adobe Bridge** show "Exporting N photos to …" only.

Copy and paste of edits are wired into the menu's API but have no menu items; use ⌘C / ⌘V.

### Rail

[Rail.tsx](src/components/aftershoot/Rail.tsx) and [rail-config.ts](src/components/aftershoot/rail-config.ts). 52px wide, 36px buttons, 20px icons that animate on hover. A label slides out to the left after the icon animation plus 300 ms; once one is open, the others open instantly until the pointer leaves. Active: `#303030` fill, `#5e5e5e` border.

| Icon | CULL | Edit & Retouch | Behaviour |
|---|---|---|---|
| One Click | ✓ | ✓ | Opens the One Click Workflow dialog; its hover label is blue |
| AI Culling | ✓ | | Panel |
| AI Editing | | ✓ | Panel |
| AI Retouching | | ✓ | Panel |
| Spray Can (bottom) | ✓ | ✓ | Toggles its own highlight; **does nothing else** |
| Keyboard shortcuts (bottom) | ✓ | ✓ | Opens the shortcuts modal at Duplicates (CULL) or Edit sliders |

Clicking the active icon collapses the panel; clicking any panel icon reopens it.

The code supports three layouts (`oneTab`, `ui1`, `ui2`). `AftershootScreen` hard-codes `ui1`, so the combined Edit & Retouch panel and the AI Tools panel are unreachable. The code comment calls this layout "UI - 2 · Separate tabs", which does not match its key.

### Side panels

`RailPanel` in [RailPanel.tsx](src/components/aftershoot/panels/RailPanel.tsx) is 344px wide with 12px padding.

#### AI Culling

| State | Content |
|---|---|
| Not run | Heading "AI CULLING", then a card: "AI Cull" / "Let AI rate, select and group duplicates & key faces across the album." / **Start AI Cull** |
| Running | Button disabled, spinner, "Running…" for 1.4 s |
| Complete, Automated | Cull Filters, Key Faces, and Duplicates (only while stacked), scrolling together |
| Complete, Assisted | Heading "AI CULLING" with Restart, then Key Faces and Duplicates; no Cull Filters section |

Start and Restart both open the Cull settings modal. The finished cull stays in place until a new one is actually started. When it ends, the app moves to CULL with this panel open.

**Cull Filters** ([CullFilterSidebar.tsx](src/components/aftershoot/panels/CullFilterSidebar.tsx)). Shares its state with the CULL filter bar.

| Row | Behaviour |
|---|---|
| Header: caret, "Cull Filters", info icon, Restart | Caret collapses. The info icon has no action |
| My Selections (count) | Toggles the Picked filter, which clears the Cull Filters below |
| AI Selections (count, "5 ★" chip) | Tri-state parent; expanded at first |
| – Highlights, Selected | Checkbox, label, count, marker (sparkle; green swatch) |
| For Review (count) | Tri-state parent; collapsed at first |
| – Maybe (4★ blue), Blurred (2★ red), Closed Eyes (1★ purple) | As above |
| All Photos (total) | Clears every CULL filter, including People and More |

Carets expand without ticking. A parent click ticks all children, or clears them if all are ticked.

**Key Faces** ([KeyFacesGrid.tsx](src/components/aftershoot/panels/KeyFacesGrid.tsx)). Shows the faces in the current photo.

- Header: caret, "Key Faces (N)", size slider (1–5 per row, 3 at first), scores toggle ("Key face scores", on at first), and a chevron menu with **Show Scores on Image**.
- Each square card is a crop around the face, with badges bottom left: eyes open (green) or closed (red), and a dot pattern for focus. Tooltips: "Eyes open" / "Eyes closed"; "Sharp" (green), "Slightly soft" (yellow), "Out of focus" (red).
- Click a card to open that photo in Loupe zoomed to the face. The zoom makes the face fill 65% of the frame, limited to 150–1600% of fit.
- Loading: two shimmering squares and no count. None: "No Faces Found".
- **Show Scores on Image** has no visible effect in Grid. It adds badges to the photo in Loupe and Survey through [FaceBoxOverlay.tsx](src/components/aftershoot/FaceBoxOverlay.tsx), whose tooltips read "Eyes Open / Eyes Closed" and "Good / Soft / Out of Focus". There, hovering a card outlines the face on the photo, and faces on the photo are clickable.

These settings are not saved. The size and scores toggle reset when the panel closes.

**Duplicates** ([DuplicatesPanel.tsx](src/components/aftershoot/panels/DuplicatesPanel.tsx)). Lists the current image's set.

| Control | Behaviour |
|---|---|
| Duplicates (N) | Collapses the section. N includes the photo itself, so a single photo reads "Duplicates (1)" |
| Sort by rating | Highest first |
| Compare | Toggles its own highlight only: **no-op** |
| Grid / Large thumbnails / List | Two columns / one column / compact rows |
| Tile click | Outlines the tile in this panel only. It does **not** change the current photo |
| Tile rating | Display only |
| Tile flag | Real; shared with the grid and the Picked filter |

Thumbnails show the unedited original. "No Duplicates Found" is written but cannot appear, because the count is never below 1.

#### AI Editing

[AIEditingPanel.tsx](src/components/aftershoot/panels/AIEditingPanel.tsx). Choices are stored in [edit-prefs.ts](src/components/aftershoot/panels/edit-prefs.ts), in memory: they carry over between albums and reset on reload.

**Before running** ("Edit Preferences"):

| Control | Default | Notes |
|---|---|---|
| AI Profile picker | My Style 3 | "Create or Browse AI Profiles" (opens the Edit modal); "Crop & Straighten only"; Instant Profile: My Style 3, 4, 9, 10; Downloaded: Graicard, True to Life, Brownies, Crispy Cream, Leo by Esteban Ruiz, Portra 400 by Maya Lin, Fuji 400H by Mark Cole; and three JPEG profiles, always disabled ("JPEG profiles can't be applied to RAW photos") |
| Explore Profiles | | Opens the Edit modal |
| Customize Profile | | **No-op**. Hidden for "Crop & Straighten only" |
| Color Profile | Adobe Color | Also Adobe Standard, Portrait, Landscape, Camera Matching. Hidden for "Crop & Straighten only" |
| AI Cropping | On | Style (General or Portrait, Loose or Aggressive; default General - Loose) and ratio (Original, 2:3, 4:5, 5:7, 1:1, 16:9; default 2:3) |
| AI Straightening | On | |
| AI Masking | On | Subject Mask Only, Subject + Sky, Subject + Background, Subject + Sky + Background. Locked to the first for "Crop & Straighten only" |
| Mask Feathering | 50 | Sharp (below 34), Medium, Soft (above 66). Resets when the panel closes |
| **Edit 300 Photos** | | The 300 is hard-coded, whatever the album or selection size |

Profile thumbnails load from picsum.photos, so they need a network connection.

**Running:** the button shows a spinner and "Editing…" for 1.4 s. Then the chosen AI Profile name is stored on *every* photo, duplicates included, as one undo step. No slider or pixel changes, but every photo now counts as Edited. The run finishes in Edit & Retouch with this panel open. "Crop & Straighten only" writes nothing.

**Complete:** "Editing Complete" with Restart; a summary such as "My Style 3 · Adobe Color" and "AI Cropping (Loose, 2 : 3) · AI Straightening · AI Masking"; then **Quick Edits**: White Balance (Temperature, Tint) and Presence (Exposure, Contrast, Highlights, Shadows, Blacks, Whites), each with −5, −1, +1, +5 buttons, plus an eye and a reset per group. **Quick Edits are not connected**: no value is displayed and no photo changes. Restart returns to the preferences with choices kept; it does not remove the applied profile.

#### AI Retouching

[AIRetouchingPanel.tsx](src/components/aftershoot/panels/AIRetouchingPanel.tsx). Entirely visual; it has **no button to run AI Retouch**.

| Section | Content |
|---|---|
| Presets | "Retouch Preset" ⌄: Student Portraits, Natural Retouch, Soft Glow. Changes the label only |
| Subject Sync (New) | "Apply presets on subjects identified across the entire album". Top four detected people with photo counts, then "+N More" or "View More". Buttons do nothing |
| Smart Object Removal (Beta) | "Smart object detection will automatically identify and remove distractions you select". Checkboxes with fixed counts: Exit Signs 30, Fire Alarms 80, Fire Extinguishers 3, Sockets 40, Thermostats 8, Garbage Cans 3. Ticks have no effect |

People counts here are numbers of *distinct* sample pictures, so they differ from the People filter, which counts tiles. All choices reset when the panel closes.

### Face detection

`FaceDetectionRunner` ([file](src/components/aftershoot/FaceDetectionRunner.tsx)) is mounted while cull status is "complete". It runs [useFaceDetection.ts](src/hooks/useFaceDetection.ts), publishes results to [faces.ts](src/components/aftershoot/faces.ts), and clears them when unmounted.

1. **Saved results first.** For bundled albums it loads `public/key-faces/<set>.json`, which is used only if its version is 1 and its photo list matches ([savedFaces.ts](src/lib/faceDetection/savedFaces.ts)). No models load.
2. **Otherwise scan** in a web worker ([faceWorker.ts](src/lib/faceDetection/faceWorker.ts)), one distinct picture at a time. This applies to imported albums, every time.
3. **Save.** Only bundled sets, only in the dev server, and only if no image failed: the result is posted to `/__key-faces/<set>` and written to `public/`. Delete the file to force a new scan.

| File | Pictures | With faces | Faces | People |
|---|---|---|---|---|
| `samples.json` (Sample Album) | 34 | 34 | 59 | 18 |
| `samples-2.json` (Hong Kong & NZ) | 34 | 1 | 3 | 3 |
| `samples-3.json` (Seaside Wedding) | 36 | 35 | 153 | 27 |

Pipeline and thresholds:

| Step | Rule |
|---|---|
| Detect (RetinaFace, 640 × 608 input) | Confidence above 0.5, overlap removal at 0.4, keep at 0.6 or more |
| Blur check | Sharpness = Laplacian variance of a 160px-wide crop. Below 40: still listed, but left out of people grouping |
| Recognise (ArcFace, 512 numbers per face) | Only faces with a detector score of 2.0 or more and sharpness of 40 or more |
| Group into people | Greedy: join the closest existing person if cosine similarity is 0.4 or more, else start a new one. Order-dependent |
| Key face | The member with the highest detection score |
| Category (InsightFace gender/age) | Median age ≤ 14 Child, ≥ 60 Elderly, else Masculine / Feminine. Stored, but not shown in this section |
| Focus label (`faceScore`) | ≥ 180 Sharp, 70–179 Slightly soft, below 70 Out of focus |
| Eyes open | Contrast around the more visible eye ≥ 0.2. A heuristic, not a model |

The models total about 17 MB (`public/models/retinaface.onnx`, `arcface.onnx`, `genderage.onnx`) plus the ONNX runtime in `public/ort`. The gender/age model is optional; if it fails, the rest continues.

Before any results exist, face counts, positions and scores are placeholders generated from the image number.

### Saved state

| Key | Contents |
|---|---|
| `editor.flags.v1` | Prototype flags |
| `rawux.dupStripPrefs.v1` | Duplicates strip options |
| `rawux.zoomPrefs.v2` | Persist zoom, per mode |

Everything else here (ratings, flags, highlights, filters, selection, tile size, panel state, cull status) is in memory. Leaving for Home and reopening the album resets it. For bundled albums the URL does record album, tab, view, tool, photo and duplicate (`?album=seaside-wedding&tab=cull&view=grid&photo=15`), so a reload returns to the same place without your changes.

### Not mounted or unreachable

Checked by searching for usages.

| Item | Status |
|---|---|
| [ImagePanel.tsx](src/components/aftershoot/panels/ImagePanel.tsx) | Component unused; only its `AIAction` type is imported |
| [ResultsTabs.tsx](src/components/aftershoot/panels/ResultsTabs.tsx) | Used only by ImagePanel, so also unmounted |
| [EditInfoPanel.tsx](src/components/aftershoot/panels/EditInfoPanel.tsx), [RetouchInfoPanel.tsx](src/components/aftershoot/panels/RetouchInfoPanel.tsx) | Used only by ResultsTabs |
| [AdjustPanel.tsx](src/components/aftershoot/panels/AdjustPanel.tsx), [panels/CropPanel.tsx](src/components/aftershoot/panels/CropPanel.tsx) | Not imported. Loupe has its own `CropPanel` |
| [HistoryPanel.tsx](src/components/aftershoot/panels/HistoryPanel.tsx) | Version list with fixed 2026 dates. No grid rail icon opens it; Loupe uses `ImageHistoryPanel` |
| [InfoPanel.tsx](src/components/aftershoot/panels/InfoPanel.tsx) | Fixed text ("DSC_9918.NEF", D7200). Loupe's panel switch also references it, but no rail icon in either view opens it |
| [EditRetouchPanel.tsx](src/components/aftershoot/panels/EditRetouchPanel.tsx), `AIToolsPanel` | Only for the unused layouts |
| `ActionCard`, `Stepper`, `ThumbnailSlider`, `Select` in [primitives.tsx](src/components/aftershoot/primitives.tsx) | Unused, or used only by unmounted panels |
| Retouch settings modal; "retouch complete" state | Nothing in the UI triggers them |
| App Settings dialog | Its button is commented out |
| `CULL_TREE`, `modelImageMap`, `rerun`, `Workspace`'s `ratingFilter` / `onToggleRating` props into panels | Defined or passed, but not used |

### User flows

**Cull a new album**

1. Create the album. It opens in CULL, Grid, with all photos unrated, one tile each.
2. Click **Start AI Cull**, choose Assisted or Automated, and start.
3. After 1.4 s ratings and duplicate badges appear, face scanning starts, and duplicates collapse. The grid shows AI Selections.
4. In the panel, untick AI Selections and tick For Review to check the rest.
5. Press 0–5 to override ratings and D to flag. Click **My Selections** to see only flagged photos, now one tile per photo.

**Review a duplicate set**

1. Keep at least one Cull Filter ticked, then click a tile with a stack badge.
2. Compare the set in the Duplicates panel; sort by rating; flag the keepers there.
3. To see one large, double-click the tile and use the strip, or press `N` for Survey. The panel itself cannot open a duplicate.

**Rate several photos at once**

1. Click the first tile, then ⇧-click the last (or ⌘-click individual tiles).
2. Press a number, or right-click › Change Stars. This is one undo step.
3. While stacked, only the first photo of each set is rated.

**Find photos of a person**

1. Open the faces menu in the filter bar, click one or more people, and choose At least One or Everyone.
2. Narrow by Ratings, Image Status or More. Use each menu's Clear, or **All Photos** in the CULL panel.

**Check faces**

1. Select a photo and look at Key Faces. Red eye or red dots mean closed eyes or poor focus.
2. Click a face to open Loupe zoomed to it. Press `G` to return.

**Apply an AI edit**

1. Go to Edit & Retouch. Choose an AI Profile.
2. Click **Edit 300 Photos**. After 1.4 s every photo is tagged Edited. The pictures look the same, because the profile is only a stored name.
3. ⌘Z removes the profile. Press `\` to compare each photo with its unedited original.

**Copy edits**

1. Select the source and press ⌘C. A settings dialog appears unless it was turned off.
2. Select the targets and press ⌘V.

### Gotchas / incomplete

**Likely bugs** (found by reading the code; not reproduced in a browser)

1. **An Assisted cull hides its own filter.** Highlights and Selected stay ticked by default, but the CULL grid shows no Cull Filters control in either the panel or the bar. The grid is silently filtered to AI Selections. To clear it, tick a flag, rating or tag, or use the filter bar in Loupe. AI ratings also appear, although Assisted is meant to add none.
2. **One failed image stalls a face scan.** `useFaceDetection` waits for `done >= i + 1`, but a photo that fails to load is never counted, so the next wait never ends. Photos without results keep shimmering. This affects imported albums. Any other scan error also leaves the loading state on, because progress never reaches 100.
3. **The Maybe chip is wrong.** The panel labels Maybe "4 ★" blue, but Maybe photos are unrated or 3★. Highlights are the 4★ ones. AI Selections shows "5 ★" although it includes 4★ photos.
4. **Switching between flat and stacked can leave stale selections**, because the selection holds photo ids in one mode and image numbers in the other and is not converted.
5. **The Edit modal's profile is ignored.** A run started there applies the profile chosen in the side panel.
6. **Masks and manual patches can be missed** by Image Status and by the Edited / Retouched tags (see Image Status).
7. **⌘C copies the image's first photo**, even when a different duplicate is selected.

**Surprising by design**

8. Rejected means "not flagged".
9. Stars and colours are one value. Setting a colour changes the stars.
10. Highlights means two unrelated things: the AI verdict and the tile star.
11. In stacked mode, keyboard, menu and tile actions apply only to the first photo of each set.
12. Flags and highlights are not undoable. The scripted "Flag" steps in the undo history do not affect the real flags.
13. In bundled albums, ⌘Z with no changes of your own walks back through the scripted session.
14. Extra photos in a duplicate set carry no invented edits, so in Edit & Retouch they can look different from the first photo of their set.
15. Cull Filters are always the AI's original verdict, so stars and category can disagree after re-rating.

**Not built:** Sort, album rename, chat, Compare in the Duplicates panel, Spray Can, Quick Edits, Customize Profile, running AI Retouch, and real rotate, clone, delete, fullscreen, reveal, album cover and capture time actions.

**Out-of-date comments:** `feature-flags.ts` says flags are toggled in Settings (they are in the ⋮ menu); `cull-data.ts` describes a ÷10 sample grid and "real" category counts (the grid shows the whole album and `CATEGORY_COUNT` only sets the pattern); `DuplicatesStrip.tsx` says its default size is used in the grid; and `HistoryPanel.tsx` says both rails use it.

## Loupe (single-image view)

The Loupe shows one photo at full canvas size with a side panel of tools, a filmstrip and a bottom bar. It is where a photo is inspected (Cull tab), edited (Edit & Retouch tab) or shot tethered (Tether tab).

Main file: [LoupeView.tsx](src/components/aftershoot/loupe/LoupeView.tsx). The canvas is [LoupeImage.tsx](src/components/aftershoot/loupe/LoupeImage.tsx), the pixels come from [PhotoGL.tsx](src/components/aftershoot/loupe/PhotoGL.tsx), the side panel is [LoupeRailPanel.tsx](src/components/aftershoot/loupe/LoupeRailPanel.tsx).

Masking and retouching are covered in their own sections. This section only says where they plug in:

| Feature | Panel in the side slot | On the canvas |
|---|---|---|
| Masking (`mask` rail) | `MaskingPanel` | `MaskLayer` inside the photo; `MaskFloatingBlocks`, `MaskCanvasBar`, `MaskBrushBarV2`, `MaskVersionSelector` over the canvas |
| Retouching (`retouch` rail) | `RetouchPanel` | nothing extra |
| Object Removal (`patch` rail) | `PatchPanel` | `MaskLayer` with `scope="removal"`, `RetouchVersionSelector` |

### Words used here

| Term | Meaning |
|---|---|
| Image | A position in the album (`selectedIndex`). A stack of duplicates is one image. |
| Photo id | Identifies one photo, including a duplicate inside a stack (`dupId(image, k)`). Edits, crop, rating and history are stored per photo id, so every duplicate has its own edits. |
| Rail | The 52px icon column on the far right. The active rail key decides which panel shows. |
| Track position | Every slider stores a number 0–100, whatever its readout says. 50 is usually zero. |
| Fit | The zoom at which the whole (cropped) photo fits the canvas. |
| Album history | The in-memory store for all edits plus undo/redo ([album-history.ts](src/components/aftershoot/history/album-history.ts)). |

### Getting in and out

#### Ways in

| Entry | Result |
|---|---|
| Double-click a grid photo, the view switcher in the filter bar, or the `L` key | `openInLoupe` / `changeView` in [index.tsx](src/routes/index.tsx) sets the view to `loupe` and records a "View : Loupe" navigation step |
| Click a face card in the grid's Key Faces panel | Opens the Loupe already zoomed to that face (`setPendingFace` → `takePendingFace`) |
| `R`, `M`, `⇧F`, `⇧B`, `⇧J` from any tab or view | Switches to Edit & Retouch, opens the Loupe on the current photo and opens that tool. These five keys can be rebound in Keyboard Shortcuts |
| A shared link with `view=loupe` | Opens on the linked photo; on Edit & Retouch also on the linked tool |
| Opening a tethered album | Opens straight into the Loupe on the Tether tab |
| Survey | Can open a photo in the Loupe through its `onOpenInLoupe` handler |

#### Which tool it opens on

`LoupeView` picks the first rail when it mounts. It also remounts when the app tab changes (`key={appTab}`). Order of priority:

1. A pending tool request (tool key or shared link) wins.
2. The grid panel you came from (`gridToolRail`): AI Editing → Manual Editing; AI Retouching → Retouching; the unused "AI Tools" layout → Crop.
3. The last Loupe tool (`lastRail`, kept by the route).
4. What AI has run (`initialRail`): one completed action opens its matching tool, several open Manual Editing, none falls back to the grid panel.
5. If the chosen tool does not exist on this tab: Cull → AI Culling, Tether → Tethering, Edit & Retouch → Manual Editing.

In the current layout (`ui1`) the grid panel on Edit & Retouch is always AI Editing or AI Retouching, so rule 2 almost always decides. Leaving Crop for the grid and opening a photo again lands on Manual Editing, not Crop.

#### Ways out

| Action | Result |
|---|---|
| `G` or the view switcher | Back to the grid. The grid panel follows the Loupe tool: Edit / Crop / Masking → AI Editing; Retouching / Background / Object Removal → AI Retouching |
| `Esc` | Back to the grid, unless Crop, Masking or Object Removal is active, the info card is open, a dialog or Radix menu is open, or focus is in a text field |
| Pinch out past Fit (Cull tab, after a cull) | Opens Survey. See [Zoom, pan and pointer gestures](#zoom-pan-and-pointer-gestures) |
| Switching app tab | Stays in the Loupe, but remounts it on the new tab's tool |

On the Tether tab `G` and `Esc` do nothing, because Tether is Loupe-only.

### Layout

```
┌───────────────────────────────────────────────┬───────────────┬──────┐
│ Filter bar (ViewBar) 40px                     │               │      │
├───────────────────────────────────────────────┤               │      │
│                                               │ Side panel    │ Rail │
│ Canvas #1c1c1c, fills the rest                │ 344px #1a1a1a │ 52px │
│                                               │               │      │
├───────────────────────────────────────────────┤ footer pinned │      │
│ Duplicates strip 64px (Cull only, sometimes)  │ (edit tools)  │      │
├───────────────────────────────────────────────┤               │      │
│ Album filmstrip 108px, resizable 80–260       │               │      │
├───────────────────────────────────────────────┤               │      │
│ Bottom bar 40px                               │               │      │
└───────────────────────────────────────────────┴───────────────┴──────┘
```

- The filter bar, strips and bottom bar only span the canvas column. The side panel and rail run full height below the app bar.
- A browse flyout (AI Profiles, Presets) is a 264px column that opens to the left of the side panel. It is in the layout flow, so the canvas shrinks.
- Collapsing the side panel removes it completely and the canvas grows. The rail stays.
- While a Masking or Object Removal version chooser covers the canvas, the side panel is `inert` and dimmed to 30%.
- The speed-edit HUD appears inside the canvas area, just above the filmstrip (`data-quick-edit-hud-host="canvas"`).

### The rail

[LoupeRail.tsx](src/components/aftershoot/loupe/LoupeRail.tsx), items in [loupe-rail-config.tsx](src/components/aftershoot/loupe/loupe-rail-config.tsx).

| Tab | Top icons | Bottom |
|---|---|---|
| Cull | AI Culling | Keyboard shortcuts |
| Tether | Tethering | Keyboard shortcuts |
| Edit & Retouch | Manual Editing `E`, Crop & Rotate `R`, Masking `M` / divider / Retouching `⇧F`, Background Changer `⇧B`, Object Removal `⇧J` / divider / History | Keyboard shortcuts |

Behaviour (`handleRailSelect`):

- Clicking another icon switches tool and opens the panel.
- Clicking the active icon collapses the panel. Clicking it again reopens it. The tool stays active while collapsed, so the crop box, for example, stays on the photo.
- `/` toggles the panel too.
- Keyboard shortcuts opens the shortcuts modal, not a panel. It starts on the section that matters: Duplicates & Faces in Cull, Crop & Masking from Crop or Masking, otherwise Edit & Retouch.

Looks:

| State | Style |
|---|---|
| Button | 36×36px, 20px icon, `#ababab` |
| Hover | faint `#e2e2e2` 5% fill, icon `#e2e2e2`, icon animation plays, then the outline icon cross-fades to its filled version |
| Active | `#303030` fill, 0.5px `#5e5e5e` border, filled icon |
| Long hover | a 36px-high label pill (`#262626`) slides out to the left with the name and a white key badge |

The pill waits for the icon's animation (500–1000ms, `RAIL_ICON_ANIM_MS`) plus 300ms. Once one pill has opened, the others open at once until the pointer leaves the rail. `RailIconButton` is shared with the grid's rail.

The rail type also lists `oneClick`, `info`, `cloud`, `spray` and `settings`. None is in the Loupe rail. `spray` is only passed by Survey.

### The canvas

`LoupeImage` stacks these layers, bottom to top:

1. `<img>` of the photo (with a CSS filter if WebGL is not available).
2. Colour washes (`EditWashes`, fallback only).
3. The WebGL canvas (`EditedPhotoGL`).
4. Face boxes (`FaceBoxOverlay`).
5. `MaskLayer` (masks and removals).
6. The tool overlay: the crop box, or the white-balance picker layer.
7. An unclipped "chrome" layer ([photo-chrome.ts](src/components/aftershoot/loupe/photo-chrome.ts)). It has the same position and rotation as the photo but is not cut off at its edge. `MaskLayer` portals gradient handles into it.
8. Not affected by zoom: the compare tag, the zoom marquee, the Survey pull pill, masking bars, the info card.
9. A 5px frame in the photo's rating colour, if "Show color border" is on, a cull has run on the Cull tab and the photo has a rating.

The frame takes the photo's own shape (or the crop's), fitted inside the canvas. There is no padding at Fit. With Crop open the canvas gets 16px padding so the handles have room.

The canvas also carries hooks other code looks for: `data-loupe-canvas` (drop target for masking cards) and `data-toast-anchor` (retouch toasts sit at its bottom centre).

Right-clicking the photo opens the shared photo menu (`PhotoContextMenu`, `surface="loupe"`).

#### Zoom, pan and pointer gestures

Zoom is stored in `LoupeView` as `actualZoom`: a percentage of the image file's natural pixels, or `null` for Fit. Maximum is 1600%. Zoom moves animate over 160ms; dragging does not animate.

| Gesture | At Fit | Zoomed in |
|---|---|---|
| Click the photo | Zoom to 100%, centred on that point | Back to Fit |
| Drag | nothing | Pan (starts after 4px) |
| Two-finger scroll / wheel | nothing | Pan. `⇧` + wheel pans sideways |
| Pinch, or `Ctrl` + wheel | Zoom | Zoom |
| `⌥` / `Alt` + scroll | Zoom | Zoom |
| `⌘`-drag on a Mac (`Ctrl` or `⌘` elsewhere) | Draw a dashed white rectangle; the photo zooms so that area fills the canvas. Under 8px does nothing | same |
| Two-finger touch pinch | Zoom | Zoom |
| `Space` | Go to the last zoom used (100% the first time) | Back to Fit |

Limits and exceptions:

- Click-to-zoom is off in Crop, Masking, Object Removal and while picking white balance. It also does nothing when Fit is already 100% or more, although the zoom-in cursor still shows.
- `⌘`-drag zoom is off in Crop and while picking white balance. It works through the masking brush.
- With a masking or removal brush in hand, two-finger scroll or the wheel changes brush size. Pinch still zooms.
- In Masking and Object Removal, `Space` is the hand tool (hold and drag), not the zoom toggle.
- Pinching out stops at Fit on the Cull tab after a cull, because going further opens Survey. Elsewhere it stops at 25% of Fit.
- Scrolling at Fit does not move to the next photo. The `onScrollStep` prop is still passed in but never called.
- Elements marked `data-own-wheel` scroll themselves; elements marked `data-loupe-ui` swallow pointer drags.
- On a Mac, `Ctrl`-click on the photo does not open the right-click menu.

Panning is always clamped, so the photo's edge never comes inside its frame.

Cursors: `zoom-in` at Fit where click zoom works; `grab` / `grabbing` when zoomed; `/cursors/marquee-zoom.svg` while the modifier is held; `/cursors/face-zoom.svg` over a clickable face.

#### Zoom when moving between photos

"Persist zoom" is kept separately for culling and editing ([zoom-prefs.ts](src/components/aftershoot/zoom-prefs.ts)). It is on by default in Cull and off elsewhere.

- Off: each new photo opens at Fit.
- On: the zoom level and the clicked point carry over. Any extra drag-panning is reset.
- If you were zoomed to a face, moving to another image always goes back to Fit.
- Switching between duplicates of the same image keeps the zoom.

#### Bottom-bar zoom control

`ImageZoomControl` in [BottomBar.tsx](src/components/aftershoot/BottomBar.tsx): a "Fit" button (white when active, grey otherwise) and a percentage button. The menu lists 6, 12, 25, 33, 50, 66 / 100 / 200, 300, 400, 800, 1600%, then Fit and Fill, then the "Persist zoom" tick. Fill is the zoom at which the photo covers the whole canvas.

A one-time note, "Zoom just got a whole lot better", appears 1.2s after the bar mounts and hides after 9s, on click, or when the menu opens. It comes back after a page reload.

#### Pull to Survey

On the Cull tab after a cull, pinching out (or `⌥`-scrolling out) at Fit shows a centred pill with a filling ring: "Keep zooming out to compare in Survey Mode". It completes after enough movement (40 units) and at least 300ms, then opens Survey 160ms later. Pausing for 350ms cancels it. Touch pinches and physical `Ctrl` + scroll never trigger it.

#### Faces on the photo

- With AI Culling active, every detected face is a click target. Clicking zooms so the face fills about 65% of the frame; clicking the same face again returns to Fit.
- Hovering a face, or its card in the Key Faces panel, outlines it in `#e2e2e2`.
- `⌥→` / `⌥←` step through faces and wrap around. This works on every tab. Before detection finishes it uses placeholder face counts and positions.
- "Show Scores on Image", in the Key Faces panel's options, adds eye and focus badges under each face.

### Bottom bar

Shared `BottomBar`, 40px. In the Loupe it shows:

| Position | Content |
|---|---|
| Left | Eye icon, "n / total" (from the active filters), file name, ⓘ button for the info card |
| Centre | Five-star rating pill in the rating's colour (clicking the current top star clears it), flag button |
| Right | Fit, zoom %, Before / After |

The filmstrip collapse button, Spray Can button and thumbnail slider exist in `BottomBar` but are not used by the Loupe.

### Image info card

[ImageInfoCard.tsx](src/components/aftershoot/loupe/ImageInfoCard.tsx). Opened and closed with ⓘ, its own ✕, or `Esc`. It stays open while you move between photos.

- `#141414` at 75%, 8px corners, 14px side padding. Starts 12px from the canvas's top-left.
- Drag it anywhere; it stays 12px inside the canvas and reopens where you left it until the page reloads.
- Content: file name with an external-link icon ("Show in folder", no action), shutter • aperture • ISO • focal length, camera body, lens, time • date • size • bytes.

Everything except the file name is made up by `metaFor` in [image-meta.ts](src/components/aftershoot/loupe/image-meta.ts). It is stable per photo; the size is always "2560x1707" and the year always 2024.

### Side panel shell

`LoupeRailPanel` decides what goes in the 344px slot:

| Rail | Content | Histogram on top | Sync / Reset footer |
|---|---|---|---|
| `ai` | Key Faces grid | no | no |
| `edit` | Edit panel | yes | yes |
| `crop` | Crop panel | yes | yes |
| `mask` | Masking panel | yes | yes |
| `retouch` | Retouch panel | no | yes |
| `background` | Background panel | no | yes |
| `patch` | Object Removal panel | no | yes |
| `history` | History list for this photo | no | no |
| `camera` | Tethering panel (replaces the whole shell) | no | no |

The content scrolls; the footer stays. A 40px fade shows above the footer while there is more to scroll. The component is memoised so resizing the filmstrip does not re-render every slider.

There is an `info` case that renders the grid's `InfoPanel`, but no Loupe icon leads to it.

#### Footer: Sync and Reset

Two joined pills, 32px high, `#303030`, hover `#3a3a3a`, disabled text `#5a5a5a`.

| Control | What it does |
|---|---|
| Sync | Disabled unless more than one photo is selected in the filmstrip. Then reads "Sync 3 photos". Opens the Sync settings modal, or runs at once if the modal's "ask" checkbox was unticked earlier |
| Paste | Replaces Sync after `⌘C` when only one photo is selected. Pastes the copied settings onto this photo. Disabled if this is the photo you copied from |
| Gear | Opens the Sync settings modal ("Sync settings") |
| Reset | Clears every stored value of the current tool on the selected photos. Disabled when there is nothing to clear |
| Chevron → Reset All | Clears every edit and retouch value of every tool on the selected photos |

Each is one undo step. Toasts: "Synced to 3 photos", "Edit settings pasted to 1 photo", "Settings already match on …", and "Reset 3 photos" (only when several photos were reset).

Reset goes to neutral, not to the look the sample photo started with.

### Manual Editing panel

[EditPanel.tsx](src/components/aftershoot/loupe/EditPanel.tsx). From top to bottom: Histogram, three selector rows, then eight collapsible sections: White Balance, Light, Presence, Curves, Color Mixer, Color Grading, Detail, Calibration.

#### Selector rows

| Row | Options | Changes the photo? |
|---|---|---|
| Color Profile | Adobe Portrait (default), Adobe Standard, Adobe Vivid, Camera Standard | Yes: a small contrast and saturation shift |
| AI Profiles | 19 marketplace profiles, 4 "My Style" ones, None. Empty text: "Select AI Profile" | No, stored only |
| Presets | 12 presets, 4 of the user's own, up to 30 new ones, None. Empty text: "Select Preset" | No, stored only |

Color Profile opens a dropdown. AI Profiles and Presets are underlined links that open a browse flyout, but only if the "Browse panels for AI Profiles & Presets" flag is on (⋮ menu in the app bar). **It is off by default, and then clicking them does nothing.**

Contrast / saturation amounts per profile: Portrait −0.04 / −0.05, Standard 0 / 0, Vivid +0.18 / +0.22, Camera Standard +0.10 / +0.06.

#### Section header

12px bold uppercase title with a caret that collapses the section. On the right are an eye and a ↺.

- **Eye ("Toggle visibility") does nothing.** It has no click handler, here or in Color Grading.
- **↺ ("Reset section")** clears every stored value of that section in one undo step. At 40% opacity when there is nothing to reset.
- All sections start open. The open or closed state is lost when you leave the panel.

#### Every slider

Readout −100…+100 means track 0–100 with zero at the centre. "Real" means the shader uses the value.

| Section | Slider | Readout min / max | Default | Drag step | Changes pixels? |
|---|---|---|---|---|---|
| White Balance | Temperature | 0 / 10000 (no unit shown) | 5000 | 50 | Real. Effect stops growing below 2000 and above 8000 |
| White Balance | Tint | −100 / +100 | +10 ("As Shot") | 2 | Real |
| Light | Exposure | −100 / +100 | 0 | 2 | Real, up to ±3 stops |
| Light | Contrast | −100 / +100 | 0 | 2 | Real |
| Light | Highlights | −100 / +100 | 0 | 2 | Real |
| Light | Shadows | −100 / +100 | 0 | 2 | Real |
| Light | Whites | −100 / +100 | 0 | 2 | Real |
| Light | Blacks | −100 / +100 | 0 | 2 | Real |
| Presence | Texture | −100 / +100 | 0 | 2 | Real |
| Presence | Clarity | −100 / +100 | 0 | 2 | Real |
| Presence | Dehaze | −100 / +100 | 0 | 2 | Real |
| Presence | Vibrance | −100 / +100 | 0 | 2 | Real |
| Presence | Saturation | −100 / +100 | 0 | 2 | Real |
| Color Mixer · Hue | Red, Orange, Yellow, Green, Aqua, Blue, Purple, Magenta | −100 / +100 | 0 | 2 | Real, up to ±30° |
| Color Mixer · Saturation | the same 8 colours | −100 / +100 | 0 | 2 | Real |
| Color Mixer · Luminance | the same 8 colours | −100 / +100 | 0 | 2 | Real, stronger on saturated colours |
| Color Grading · Global, Shadows, Midtones, Highlights | Hue | −100 / +100 | 0 | 2 | Real only when Saturation is above 0 and the wheel is centred |
| same four ranges | Saturation | −100 / +100 | 0 | 2 | Real above 0. Negative values do nothing |
| same four ranges | Luminance | −100 / +100 | 0 | 2 | Real |
| Color Grading · All | Hue, Saturation, Luminance | −100 / +100 | 0 | 2 | **Stored only** |
| Color Grading | Blending, Balance | −100 / +100 | 0 | 2 | Real, but only visible once a range has colour or luminance |
| Detail · Sharpening | Amount | −100 / +100 | 0 | 2 | Real. Negative softens |
| Detail · Sharpening | Radius, Detail, Masking | −100 / +100 | 0 | 2 | Real, but only when Amount is not 0 |
| Detail · Manual noise reduction | Luminance, Color | −100 / +100 | 0 | 2 | Real above 0. Negative values do nothing |
| Detail · Manual noise reduction | Detail (twice), Contrast, Smoothness | −100 / +100 | 0 | – | Always disabled |
| Calibration · Shadows | Tint | −100 / +100 | 0 | 2 | Real, green / magenta in the dark tones |
| Calibration · Red, Green, Blue primary | Hue | −100 / +100 | 0 | 2 | Real, up to ±30° |
| Calibration · Red, Green, Blue primary | Saturation | −100 / +100 | 0 | 2 | Real |
| Presets flyout | Amount | 0 / 100 | 50 | none | **Stored only** |

Sliders in other panels covered here: Straightening (see [Crop & Rotate](#crop--rotate), real) and Background's Intensity (0 / 100, default 50, stored only). Masking has its own copy of the 13 White Balance, Light and Presence sliders per mask, and the shader applies those too.

#### How a slider row behaves

[slider-primitives.tsx](src/components/aftershoot/loupe/slider-primitives.tsx) (`SliderRow`, `GradientSlider`, `ResetLabel`) and [slider-focus.ts](src/components/aftershoot/loupe/slider-focus.ts).

Row: 106px label, track, 36px right-aligned readout, all 12px. Text is `#777`, or `#e2e2e2` when focused. The track is 4px high in an 18px hit area. The handle is a thin pill in a dark halo that grows from 2×12px to 4×14px when active. Plain tracks fill from the centre; coloured tracks show a gradient and no fill.

| Action | Result |
|---|---|
| Hover the row | Focuses it (text and handle light up) |
| Drag or click the track | Jumps to the pointer in steps, at most one every 35ms. One undo step on release |
| Hover the label when the slider has moved | The label fades to "Reset"; clicking it resets |
| Double-click the track | Resets |
| `↑` / `↓` | ±1 on the readout (Temperature ±50). `⇧` makes it 5×. Saved 400ms after the last press |
| `Tab` / `⇧Tab` | Next / previous visible slider, wrapping, scrolled to the middle of the panel |
| `Esc`, or click elsewhere | Drops focus |
| Disabled | 40–50% opacity, not-allowed cursor |

`←` / `→` always change photo; they never move a slider.

While dragging, the value goes through a small preview store ([live-preview.ts](src/components/aftershoot/history/live-preview.ts)), so only the photo and slider rows redraw. The album history gets the value once, on release.

Speed-edit keys (Q, W, E, R…) also drive the 13 White Balance, Light and Presence sliders. While a key is held, its row is highlighted and scrolled into view. `E` and `R` are shared: a tap runs the tool shortcut, holding for 300ms adjusts the slider (default "hold" mode). The keyboard section covers this in full.

#### White balance

- **WB Profile**: As Shot (default), Auto, Daylight, Cloudy, Shade, Tungsten, Custom. A profile sets the photo's temperature and tint only if those sliders have no stored value. It never moves the sliders.
- **Eyedropper** ([wb-picker.ts](src/components/aftershoot/loupe/wb-picker.ts)): turns the photo into a crosshair layer. Clicking anywhere sets the profile to "Custom" and stops picking. **It does not sample a colour**, and "Custom" has no preset values, so with untouched sliders the result is the same as As Shot. Pressing the button again, `Esc`, or leaving the panel cancels it.

| Profile | Temperature / Tint used |
|---|---|
| Auto | 5200 / +10 |
| Daylight | 5500 / +10 |
| Cloudy | 6500 / +14 |
| Shade | 7500 / +16 |
| Tungsten | 2850 / 0 |

#### Tone curve

[ToneCurve.tsx](src/components/aftershoot/loupe/ToneCurve.tsx). Four round buttons (Master, Red, Green, Blue) above a square 4×4 grid on `#171717`.

| Action | Result |
|---|---|
| Click empty space | Adds a point and keeps dragging it. Ignored within 2% of an existing point's column |
| Drag a point | Moves it. End points only move up and down; others stop 2% short of their neighbours |
| Double-click a point | Removes it (not the end points) |

- An unedited curve is grey (`#4a4a4a`) with no points shown. Once edited it takes the channel's colour and shows 10px points.
- Other edited channels show as faint lines behind.
- While dragging, the bottom-right corner reads input / output on a 0–255 scale.
- Each add, move and remove is one undo step.
- The line is a monotone cubic, so it never overshoots. The shader uses the same function (`monotone`) for a 256-step lookup table. Master is applied first, then the channel.

#### Color Mixer

Text tabs HUE (default), SATURATION, LUMINANCE, ALL. ALL lists all 24 sliders; they are the same values as in the single tabs.

#### Color Grading

Five small round buttons: Global, Shadows, Midtones (default), Highlights, All. Each range keeps its own Hue, Saturation, Luminance and wheel. A caret with a grey square shows or hides the wheel.

The wheel is 200px with a 10px handle, clamped to the circle. Distance from the centre is strength. Once it is off centre it replaces the Hue slider, and the Saturation slider adds to its strength.

#### Browse flyouts (flag on)

[Flyout.tsx](src/components/aftershoot/loupe/Flyout.tsx) and [BrowsePanels.tsx](src/components/aftershoot/loupe/BrowsePanels.tsx). The panel fades in, 264px wide, with a title and ✕. It closes with ✕, `Esc`, the link again, or a tool switch. Picking an item keeps it open.

| Panel | Tabs | Content |
|---|---|---|
| AI Profiles | Marketplace, Yours | Two-column cards in collapsible groups (True to Life, Bold and Vibrant, Butter Pecan). Yours has Favorite and Created. The two filter buttons ("Wedding: True to Life 2", "Type") do nothing |
| Presets | Recommended, Yours | Groups Yours, Portraits: Edgy, Seasons : Spring. "+" adds "New Preset n", applies it and jumps to Yours. The applied preset shows an Amount slider |
| Retouching Presets | Recommended, Yours | `RetouchPresetsBrowser` lives here but is opened by the Retouch panel |

Cards show the current photo with a made-up CSS filter picked from the preset's name. The applied card has a `#3b5bff` ring and label. Clicking it again removes it. Hearts toggle favourites, which are forgotten when the flyout closes. New presets last until reload and hold no slider values.

### Histogram

[Histogram.tsx](src/components/aftershoot/loupe/Histogram.tsx), pinned to the top of Edit, Crop and Masking. The header is 39px plus a divider so it lines up with the filter bar.

- 104px chart, `#242424` with a 12×5 grid of `#1c1c1c` cells. Channel areas, a grey shared area, and red, green and blue lines.
- An info row below: ISO, focal length, aperture, shutter. Made up by `metaFor`.
- **The curves are real.** After each draw, `PhotoGL` copies the frame to a 200px-wide buffer on the GPU, reads it back without blocking, sorts it into 160 bins and publishes it by photo id ([histogram-store.ts](src/components/aftershoot/loupe/histogram-store.ts)). It updates at most about eight times a second.
- It measures the whole photo, not the crop. In Before it shows the original.
- Until the first real result, or without WebGL, it draws generated curves that slide with Exposure.
- The two corner triangles ("Show shadow clipping", "Show highlight clipping") only change their own colour. No clipping shows on the photo.
- Collapsed or open is remembered until reload.

### How the photo is rendered

#### Pipeline

[edit-params.ts](src/components/aftershoot/loupe/edit-params.ts) (`editParamsOf`) turns stored track positions into −1…+1 numbers. `PhotoGL` passes them to one WebGL2 fragment shader that draws a single full-screen pass at the file's own resolution. CSS then scales the canvas for zoom.

Order inside the shader:

1. Read the source pixel. If nothing is changed and there are no masks, output it as is.
2. Noise reduction, then sharpening or softening.
3. In linear light: white balance and calibration as one 3×3 matrix, then exposure.
4. Highlights, shadows, whites, blacks, then contrast, clarity, texture, dehaze, saturation, vibrance. The colour profile's contrast and saturation are added here.
5. Color Mixer.
6. Color Grading.
7. Calibration shadows tint.
8. Tone curve.
9. Each visible mask's 13 local adjustments, blended by the mask's alpha. **At most 8 masks**; the rest are ignored.

Clarity, texture and similar effects compare the pixel with a blurred copy from the texture's mipmaps.

The source is the photo as shot, or a copy with Object Removal's fills baked in (`useRetouchedSrc`), so edits also apply to removed areas. **Retouch sliders, Background settings, AI Profiles and Presets are never read by the shader.**

Performance details worth keeping:

- One WebGL canvas is kept for the life of the page and moved in and out of the DOM. Returning to the same photo needs no new upload.
- A redraw is skipped if nothing that affects pixels has changed (`pixelSig`).
- The photo is decoded off the main thread before upload.

#### Fallbacks

If WebGL2 is missing, the shader fails, the context is lost or the photo fails to load, `onStatus(false)` fires. The Loupe then shows the plain `<img>` with a CSS approximation ([edit-preview.tsx](src/components/aftershoot/loupe/edit-preview.tsx)): brightness, contrast and saturate filters, plus colour washes for temperature and tint. It covers White Balance, Light and Presence only, without Texture. It does not try WebGL again until the Loupe is reopened.

#### Crop and rotation geometry

[crop-config.ts](src/components/aftershoot/loupe/crop-config.ts). Nothing is baked into pixels; the crop is CSS only.

- A crop is `{x, y, w, h}` in percent of the photo after 90° turns and flips, with its top-left at x, y.
- Turns come first, then flips. A 90° turn swaps the two flip flags so the photo keeps looking right.
- Straightening rotates the photo about its own centre inside the frame. It is never scaled up.
- `fitCropToRotation` keeps the crop inside the rotated photo: it slides the box back first and shrinks it only if needed, so empty corners never show.
- `effectiveCropOf` (stored crop, constrained to the rotation) is what every view draws.
- `toOriented` / `fromOriented` convert points between the photo as shot and as displayed. `cropViewOf` does the same for masking pins.

#### Thumbnails

[CroppedPhoto.tsx](src/components/aftershoot/loupe/CroppedPhoto.tsx) draws the cropped, rotated photo in the filmstrip, grid and duplicates strip. `FittedCroppedPhoto` centres it in the grid's 3:2 box.

[edited-thumbs.ts](src/components/aftershoot/loupe/edited-thumbs.ts) renders edited thumbnails with the same shader through one shared off-screen canvas:

- Photos not changed since the page loaded show the CSS approximation, even though the sample photos start with edits.
- After a change, only the affected tiles that are on screen (or within 200px) re-render, 250ms after the last change, one at a time when the browser is idle.
- `EditedThumbsSync`, mounted once in the route, feeds it.
- Removed objects show in the filmstrip but not in the grid or the duplicates strip, because only the filmstrip passes `removals`.

### Crop & Rotate

[CropPanel.tsx](src/components/aftershoot/loupe/CropPanel.tsx) is the panel; [CropOverlay.tsx](src/components/aftershoot/loupe/CropOverlay.tsx) is the box on the photo. Opened with `R` or the rail. Pressing `R` again, or `Enter`, goes to Manual Editing.

#### Panel controls

| Control | What it does |
|---|---|
| Aspect Ratio | Reshapes the crop to the largest box of that ratio, centred as near as possible to the current one |
| Switch orientation (X) | Turns the ratio between landscape and portrait. White when flipped |
| Straightening | −45.00 to 45.00, default 0. No drag steps. `↑` / `↓` = 0.1°, with `⇧` 1° |
| Crop Overlay | Thirds (default), Golden Ratio, Grid (6×6), Diagonal, None. Remembered until reload |
| Flip horizontal, Flip vertical | Mirrors the photo, its crop box and the straightening angle. White when on |
| Rotate left, Rotate right | 90° turns; the crop box turns with the photo |

Aspect ratios, in menu order: Original, Custom, 1 x 1, 4 x 5 / 8 x 10, 8.5 x 11, 5 x 7, 2 x 3 / 4 x 6, 4 x 3, 16 x 9, 16 x 10. Ratios follow the photo's orientation, so 4 x 5 is upright on a portrait photo. The choice is stored as an index into `CROP_ASPECTS`; only add new ones at the end.

#### The crop box

White 1px outline, 18px corner brackets, 14px side ticks, and 45% black over everything outside. The whole photo stays visible. Minimum size is 5%.

| Action | Result |
|---|---|
| Drag inside | Moves the box within the photo |
| Drag a corner | Resizes from the opposite corner |
| Drag a side | Free ratio: moves that edge. Locked ratio: grows both ways about the centre line |
| Hold `⇧` in Custom | Keeps the current shape |
| Drag outside the box, on the photo | Straightens, rotating about the photo's centre. A 12×12 grid shows meanwhile |
| `X` | Switch orientation |
| `O` | Next overlay |

Cursors are custom black arrows with a white edge: straight ones for the eight handles, curved ones that bend around whichever side of the box the pointer is on.

Rules:

- **The default ratio, Original, locks the box to the photo's shape.** Choose Custom for a free crop.
- When a resize on a straightened photo meets the photo's edge, it stops there and the opposite corner stays put.
- Straightening may shrink the box. The smaller box is saved, so turning back does not grow it again.
- Dragging outside only works where the photo's frame extends past the box. With an uncropped, unrotated photo there is no such area, so use the slider.

#### Commit and cancel

There is no Apply or Cancel button. Every drag, turn, flip or ratio change is saved at once as its own undo step. `Enter` just leaves the tool. **`Esc` does nothing in Crop**; use `⌘Z` to go back a step. Leaving Crop any other way also keeps the crop. The tool stays open when you move to another photo.

While dragging, values live in a draft store ([crop-draft.tsx](src/components/aftershoot/history/crop-draft.tsx)) so only the box, panel and photo angle update.

#### Resetting

- Hover "Aspect Ratio" or "Straightening" to get "Reset" on the label. Double-clicking the straighten track also resets it.
- ↺ on the Crop section clears box, ratio, orientation, straightening **and** rotate and flip.
- ↺ on the Rotate & Flip section is always disabled, because its values are stored outside that section's scope.
- The footer's Reset clears everything for the Crop tool.

### Before / After

[compare.tsx](src/components/aftershoot/loupe/compare.tsx), state in `LoupeView`.

| Mode | Edits and masks | Removed objects | Tag on the canvas |
|---|---|---|---|
| Before | off | off | "Before" |
| After · Full changes (default) | on | on | none |
| After · Only edits | on | off | "After · Only edits" |
| After · Only retouch | off | on | "After · Only retouch" |

- Crop, rotation and straightening stay on in every mode, so both views line up.
- The two "Only" modes are available when the photo has both kinds of change. Edits means any Edit or Masking value, or AI Editing has run. Retouch means any Retouch, Background or Object Removal value, or AI Retouching has run.
- Otherwise the menu still opens, with those two items greyed out.

| Control | Action |
|---|---|
| Bottom-bar icon | Toggles Before and the current After mode |
| Chevron next to it (not in Cull) | Menu: Full changes `\`, Only edits `⇧\`, Only retouch `⌥\` |
| Canvas tag, top-left | Opens the same menu (a plain label in Cull) |
| `\`, `⇧\`, `⌥\` | Toggle Before against that mode. Not registered on the Cull tab |

It snaps back to After · Full changes when the photo, the tool, any edit value, the masks or the removals change.

### Background Changer

[BackgroundPanel.tsx](src/components/aftershoot/loupe/BackgroundPanel.tsx). **The whole panel is a mock: it stores values but never changes the photo.** "Blue 01" looks selected on a photo with no background applied.

| Area | Controls |
|---|---|
| Change Background | ↺ "Reset background" returns to Blue 01 |
| Uploads | "+" picks an image file; up to 12, kept until reload |
| Aftershoot Backgrounds | Transparent, White 01, Black 01, Red 01, Blue 01 (default), Fabric 01, Brown 01. "Explore More" does nothing |
| Controls | Fill (Center Fill, Stretch, Tile, Fit); read-only chips for scale (100), X, opacity (100 %) and Y; flip and rotate buttons |
| Position pad | Drag to set X / Y from −100 to 100. Double-click centres it |
| AI Shadows | Checkbox, on by default; Intensity slider 0–100, default 50, dimmed when off |

Every change is still an undo step, shows in History, and marks the photo as retouched.

### Filmstrip

[AlbumFilmstrip.tsx](src/components/aftershoot/loupe/AlbumFilmstrip.tsx). Also used by Survey. It cannot be collapsed in the Loupe.

- Every tile has the same height and is as wide as the photo's crop, held between 1:2 and 4:1. More extreme crops sit centred inside.
- 6px gaps, 3px corners, `#242424` behind the photo.
- The current photo is kept centred: smoothly when it changes, instantly when the strip resizes.
- Only photos that pass the filter bar show.
- Stacked or not: on the Cull tab, after a cull and with Cull Filters ticked, a duplicate stack is one tile. Otherwise every duplicate has its own.

| Element | When |
|---|---|
| White 1.5px outline | Current photo, and every photo in the multi-selection |
| Grey `#303030` outline | All others |
| Coloured pill under the tile | After a cull, in the rating's colour |
| Stack icon with a count, top-right | Cull tab, stacked photos, tile at least 44px wide |
| Palette (Edited) and bandage (Retouched) chips, top-left | Edit & Retouch tab. Tiles are at least 56px wide there |

| Action | Result |
|---|---|
| Click | Go to that photo; selection becomes just it |
| `⌘` / `Ctrl`-click | Add or remove from the selection without leaving the current photo. The current photo always stays selected |
| `⇧`-click | Select a range from the current photo |
| Right-click | Photo menu |
| Drag the top edge | Resize, 80–260px |
| Double-click the top edge | Back to 108px |

The height is remembered until reload and shared with Survey. Tiles are sized with a CSS variable (`--film-tile-h`), so resizing does not re-render them.

### Duplicates strip

[DuplicatesStrip.tsx](src/components/aftershoot/DuplicatesStrip.tsx), above the filmstrip. It shows only when all of these are true: Cull tab, cull complete, Cull Filters ticked, AI Culling active and its panel open.

- 64px high, fixed. A small tab on its bottom edge hides and shows it.
- Shows the current image's stack; click a tile to view that duplicate. A rating-coloured bar sits under each. A photo with no duplicates shows "No Duplicates".
- The gear ("Duplicate options") holds three ticks, stored in [dup-strip-prefs.ts](src/components/aftershoot/loupe/dup-strip-prefs.ts):

| Option | Default | Effect |
|---|---|---|
| Sort by Importance | off | Highest rating first |
| Cycle through Duplicates | on | `,` `.` and `↑` `↓` wrap inside the stack. Off: `,` `.` flow into the next image's stack |
| Show color border | on | The 5px rating-coloured frame around the canvas |

### Tethering

#### Empty state and capture

[TetherEmptyState.tsx](src/components/aftershoot/loupe/TetherEmptyState.tsx). A tethered album with no shots shows only the empty state on the canvas: a camera icon, "Waiting for your first shot", "Press your camera shutter or click Capture". There is no filmstrip or bottom bar yet.

The Capture button is a 44px round shutter, 16px above the canvas's bottom edge, 40% opaque until hovered. It appears on both tabs of a tethered album, in the Loupe and the grid. There is no keyboard shortcut and no camera connection.

Each click flashes the canvas white for 300ms and calls `captureTether` in [useCullStore.ts](src/features/import/store/useCullStore.ts):

- It adds the next sample photo, named IMG_0001 and so on.
- With RAW and JPEG import both on (the default) it adds two photos, `.CR3` and `.JPG`. With only one on it adds one. With both off it still adds a `.CR3`.
- With Auto Advance on (the default) the view jumps to the new photo, the CR3 of a pair.

Shots are kept per album in memory. The active list is mirrored in [tether-shots.ts](src/components/aftershoot/tether-shots.ts), outside React, so photo lookups can read it. Tethered photos are never stacked.

The first tethered album in a session also shows the "Setup your tethered shoot" dialog. Its answers are not used by the Tethering panel.

#### Tethering panel

[TetheringPanel.tsx](src/components/aftershoot/loupe/TetheringPanel.tsx), 344px, `#1c1c1c`. No histogram or footer.

| Control | Works? |
|---|---|
| Canon EOS R6 Mark II with a green dot; Eject | Fixed text; Eject does nothing |
| Destination Folder `~/Pictures/Client Preview` | Fixed text |
| File Naming (Default) | Does nothing |
| **Auto Advance to Next** | **Real** |
| Edit effects: RAW / JPEG tabs; AI Crop, AI Straighten, AI Mask ticks | Toggle visually, no effect, reset when the panel closes |
| Edit Profile, Loose, Default, Subject Mask with Edits, Retouch Preset | Do nothing |
| Camera: f 5.6, 1/300, ISO 300, Fluorescent | Fixed text |
| **Import: RAW, JPEG** | **Real**: decides which files a capture adds |
| Save to SD Card | Toggles visually only |
| Format, Aspect Ratio, Shoot Mode, Focus Mode | Do nothing |

### Panels covered in other sections

- **AI Culling** shows only the Key Faces grid (`KeyFacesGrid`): "Key Faces (n)", a size slider, a scores toggle. Loading shows two shimmer tiles; none found shows "No Faces Found".
- **History** (`ImageHistoryPanel`) lists this photo's changes, newest first, down to "Original". Clicking a step takes this photo back to it. Changes made in the grid are left out.

[dock-drag.ts](src/components/aftershoot/loupe/dock-drag.ts) and [DockGrip.tsx](src/components/aftershoot/loupe/DockGrip.tsx) belong to Masking, although `EditPanel`'s `Section` also renders `DockGrip` (which shows nothing outside a docked block):

- `beginBlockDrag` drags a masking block between the panel and the canvas. The block dims to 35%, a copy follows the pointer after 4px, a blue line shows the drop position in the panel, and a blue border marks the canvas. `Esc` cancels.
- Dropping the Masks or tool card within 24px of the canvas's top-right corner snaps it there.
- `beginRowDrag` reorders slider rows inside a list.

### Keyboard

| Key | Action | Where |
|---|---|---|
| `←` / `→` | Previous / next photo shown by the filters | all tabs |
| `0`–`5` | Rate the current photo | all tabs |
| `D` / `Y` | Flag / add to Highlights | all tabs (on Edit & Retouch a tap; holding `D` is Saturation, holding `Y` is Shadows) |
| `Space` | Fit ↔ last zoom | not in Masking / Object Removal |
| `⌥←` / `⌥→` | Previous / next face | all tabs |
| `G`, `Esc` | Back to the grid | not in Tether |
| `/` | Show / hide the side panel | all tabs |
| `E` | Manual Editing; again collapses or reopens the panel | Edit & Retouch, inside the Loupe |
| `R`, `M` | Crop, Masking; again goes to Manual Editing | from anywhere |
| `⇧F`, `⇧B`, `⇧J` | Retouching, Background, Object Removal | from anywhere |
| `X`, `O`, `Enter` | Switch orientation, next overlay, leave Crop | Crop |
| `\`, `⇧\`, `⌥\` | Before / After | not in Cull |
| `Tab`, `↑`, `↓`, `⇧` | Slider focus and nudging | any panel with sliders |
| `,` / `.` | Previous / next in the duplicate stack | Cull, after a cull |
| `↑` / `↓` | Same, wrapping | Cull, strip visible, Cycle on |
| `;` / `'` | Previous / next image (by index, ignoring filters) | Cull, after a cull |
| `⌘Z` / `⇧⌘Z` | Undo / redo across the album, with a toast | all tabs |
| `⌘C` / `⌘V` | Copy / paste edit settings | all tabs |
| `⌘A` / `⌘D` | Select all / select none in the filmstrip | all tabs |

Undo and redo take you to the photo and view where the change was made but keep the current tool.

These appear in the Keyboard Shortcuts list but have no working handler in the Loupe: `I` (image info), `H` (history), `J` (clipping), `⇧⌘R` (reset all sliders). Crop's orientation key is hard-coded to `X` (`⇧X` also works); rebinding "Reverse aspect ratio" has no effect. `⌘[` and `⌘]` (rotate) and `F` (fullscreen) only show a toast, even in Crop; use the Rotate buttons there. `O` is also the speed-edit key for Texture, so scrolling while holding it in Crop changes Texture.

### State and storage

**Edits are not saved.** They live in the album history in memory and are gone when the album is reopened or the page reloads.

Keys look like `tool:Section/Label`, stored per photo id:

| Example key | Value |
|---|---|
| `edit:Light/Exposure` | 0–100 track position |
| `edit:/Color Profile`, `edit:White Balance/WB Profile` | index into the option list |
| `edit:Color Mixer · Hue/Red` | 0–100 |
| `edit:Color Grading · Shadows/Wheel.x` | 0–1 |
| `edit:Curves/red.n`, `.x0`, `.y0`… | point count and points, 0–100 |
| `crop:Crop/Crop Box.x` (`.y`, `.w`, `.h`) | percent |
| `crop:/Aspect Ratio`, `crop:/Aspect Orientation` | index, 0 or 1 |
| `crop:/Straightening`, `crop:/Rotate`, `crop:/Flip Horizontal` | 0–100, quarter turns, 0 or 1 |
| `background:/Background`, `background:/Position.x`… | index, −100…100 |

A missing key means default. New options must be added at the end of a list, because stored indexes would shift.

Saved in the browser (localStorage):

| Key | Holds |
|---|---|
| `rawux.zoomPrefs.v2` | Persist zoom for Cull and for Edit |
| `rawux.dupStripPrefs.v1` | The three duplicates strip options |
| `editor.flags.v1` | The browse panels flag |
| `rawux.maskVersion.v1`, `rawux.retouchVersion.v1` | Chosen Masking and Retouch versions (read by their own sections) |

Kept until the page reloads: filmstrip height, info card position, histogram open or closed, crop overlay, "Show Scores on Image", new presets, uploaded backgrounds, tethered shots, tether settings.

Lost when the Loupe closes: zoom level, panel collapsed state, Before / After, info card open, Key Faces size.

The address bar follows tab, view, tool and photo for sharing, but never contains edits. New and tethered albums get no link.

### Real or mocked

| Real | Mocked or no effect |
|---|---|
| White Balance, Light, Presence, Curves, Color Mixer, Color Grading (four ranges), Calibration, Sharpening, two noise sliders | AI Profiles, Presets, Preset Amount, Color Grading "All" |
| Color Profile (simple shift) | White balance eyedropper sampling |
| Crop, straighten, rotate, flip | All of Background Changer |
| Histogram curves | Clipping buttons, all EXIF values |
| Before / After | Section and Color Grading eye buttons |
| Face detection zoom, once the scan has run | Camera connection and most of the Tethering panel |
| Undo, Sync, Paste, Reset | "Show in folder", "Explore More", profile filter buttons |

### Not mounted or unused

Checked with grep across `src`:

- `RailTooltipProvider`, `SliderRow`, `CroppedPhoto` and the other main components listed above are all mounted. No whole component file in this section is orphaned.
- `RetouchPresetsBrowser` is used only by the Retouch panel.
- `MaskSvg` in `loupe-rail-config.tsx`: defined, never used.
- `panelDropHover` and `panelDrop` in `dock-drag.ts`: exported, never called.
- `shotCrop` in `crop-config.ts`: never used.
- `comingSoon` on `Section`: never passed.
- `LoupeImage`'s `onScrollStep`: passed, never called. Its `zoom` prop is never passed.
- `LoupeView`'s `cullFiltersVisible`: received, never read. From the shared `ai` object the Loupe only reads `actionStatuses`.
- `LoupeView`'s `oneClick` branch and `LoupeRailPanel`'s `info` case: no Loupe icon reaches them.

### User flows

#### Cull a photo with faces and duplicates

1. On the Cull tab, open a photo. The AI Culling panel shows its faces.
2. Click a face card. The canvas zooms to that face. `⌥→` goes to the next one.
3. Click the same card, or press `Space`, to return to Fit.
4. Press `.` to step through the duplicates. The frame colour shows each one's rating.
5. Press `1`–`5` to rate, then `→` for the next image.
6. To compare, pinch out at Fit until the ring fills. Survey opens.

#### Edit a photo

1. On Edit & Retouch, open a photo from the AI Editing grid. Manual Editing opens.
2. Drag Exposure. The photo and histogram update live; release saves one undo step.
3. Hover the Exposure label and click "Reset" to undo just that slider.
4. Press `\` to see Before, and again for After.

#### Crop and straighten

1. Press `R`. The whole photo shows with the current crop box.
2. Pick an Aspect Ratio, or Custom for a free shape.
3. Drag the corners and move the box.
4. Drag the Straightening slider. The box shrinks to avoid empty corners.
5. Press `Enter`. The canvas shows the cropped result and Manual Editing opens.
6. To change your mind, press `⌘Z` once per step.

#### Copy edits to other photos

1. Edit the current photo.
2. `⌘`-click other photos in the filmstrip. The footer button changes to "Sync 3 photos".
3. Click it, choose what to copy in the modal and confirm. Toast: "Synced to 3 photos".
4. One `⌘Z` undoes it on all of them.

#### Shoot tethered

1. Start Tethered Shooting from the import flow. The Loupe opens on Tether with the setup dialog.
2. Click Start Shooting. The canvas says "Waiting for your first shot".
3. Click Capture. The canvas flashes and shows IMG_0001.CR3; the filmstrip and bottom bar appear.
4. Keep capturing; the view follows each new shot.
5. Click Edit & Retouch. It opens on the grid.

### Gotchas / incomplete

Behaviour that is likely to look like a bug:

1. **Small arrow-key nudges can be lost.** A single `↓` from a whole track position (for example from the default) shows −1, then snaps back after 400ms. A step is only recorded when the rounded track position changes, and one nudge is half a unit. Single `↑` presses work once and then stick (0 → +1, but not on to +2). Holding the key, or pressing it several times quickly, works. See `useHistorySlider.onCommit`.
2. **The Color Grading wheel is mirrored top to bottom.** The picture runs clockwise but the shader's hue angle runs anticlockwise, so dragging to yellow at the bottom adds violet.
3. **Small wheel moves are not undoable.** Moving the handle by less than about 5% of the wheel can change the photo without adding a history step.
4. **WB Profile does nothing on most sample photos.** About five in six start with stored Temperature and Tint, which win over the profile. Resetting one slider stores its default, so it still wins. Use the section's ↺ first.
5. **`Esc` can do two things at once.** With the white balance picker, a dropdown, the zoom menu, a browse flyout or a focused slider active, `Esc` closes or drops it and also leaves for the grid.
6. **The open info card blocks shortcuts.** It has `role="dialog"`, and many handlers stop when a dialog is present: `G`, `/`, `D`, `R`, `M`, `⇧F`, `⌘A`, and `Enter` in Crop. Arrow keys, ratings, `E`, `Space` and `\` still work.
7. **An untouched photo is not identical in Before and After.** The default profile, Adobe Portrait, slightly lowers contrast and saturation. Adobe Standard is the true neutral.
8. **The original can flash when changing photo.** Until the new photo is uploaded to WebGL, the plain `<img>` shows without edits or fallback filter.

Incomplete or misleading:

9. The Crop tool has no cancel, and `Esc` does nothing there.
10. The Rotate & Flip ↺ is always disabled; the Crop ↺ clears those values instead.
11. Browse panels are behind a flag that is off, so AI Profiles and Presets look clickable but are not.
12. Running AI Editing only writes the AI Profile's name onto every photo. No pixels change.
13. Sample photos start with invented edits and history. Steps such as "Crop : 4 : 5 · Straighten 0.6°" or "Mask : Subject · +0.3 Exposure" are labels only and changed nothing. They can still enable Reset and mark a photo as edited.
14. One of the four seeded starting presets ("Ektar 100 Soft") is not in the preset list, so those photos show "Select Preset".
15. 100% zoom means the file's own pixels. The Sample Album is 6000×4000, the others about 1000–1600px wide, so 100% looks very different between albums. The `1600` passed to `photoUrl` does not resize anything.
16. The WebGL canvas is drawn at full file size, up to 6000×4000, on every change.
17. The zoom menu offers fixed levels below Fit, including ones pinching cannot reach.
18. `Tab` is taken over by sliders whenever a panel with sliders is open, so keyboard users cannot tab to other controls.
19. Double-clicking a slider track can add an undo step for the first click's jump before the reset.
20. Grid thumbnails and the duplicates strip do not show removed objects.
21. Some code comments are out of date, for example "340px panel" (it is 344) and "photo-gl.ts" (it is `PhotoGL.tsx`).

## Masking

Masking is the Loupe tool for local adjustments: you select part of a photo (subject, sky, a person's hair, a painted area, a gradient) and move sliders that affect only that part. It lives in the Edit & Retouch tab, third icon on the Loupe rail ("Masking", key **M**), and can be deep-linked with `tool=masking`.

What is real and what is not, in short:

- **Real:** AI selections (ONNX models in the browser, with results shipped for all 104 bundled photos), brush, gradients, Object selection, mask compositing, all 13 sliders (WebGL), undo/redo.
- **Saved across reloads:** the masks themselves. **Not saved:** the slider values, which live in the in-memory album history. After a reload the masks are there but do nothing until you move a slider again.
- **Does not work:** syncing or pasting masks to other photos. The option exists and slider keys are copied, but the masks are not.

Object Removal (rail key `patch`) reuses the same store and canvas layer with `scope: "removal"`; this section only mentions it where the code is shared.

### Where the code is

| File | Responsibility |
|---|---|
| [mask-store.ts](src/components/aftershoot/loupe/mask-store.ts) | Data model, persistence, selection and tool state, all actions, AI result registration, canvas compositing, slider definitions, pin positions. A plain module-level store read with `useMaskStore()`. |
| [MaskingPanel.tsx](src/components/aftershoot/loupe/MaskingPanel.tsx) | Side panel, floating Masks card, floating tool card, canvas Add / Subtract bar, version chooser, pickers, rows, menus. |
| [MaskLayer.tsx](src/components/aftershoot/loupe/MaskLayer.tsx) | Everything drawn on the photo: overlay, pins, brush ring, box, hints, busy chips. Also the pointer and keyboard handling, and `useMaskBrush` (state for every brush toolbar). |
| [BrushToolbar.tsx](src/components/aftershoot/loupe/BrushToolbar.tsx) | Floating brush bar, its docked form, the drag-to-change setting cells. |
| [GradientTools.tsx](src/components/aftershoot/loupe/GradientTools.tsx) | Linear and radial handles, gradient pins. |
| [mask-version.ts](src/components/aftershoot/loupe/mask-version.ts) | Chosen version, panel order, floating positions, slider order. |
| [dock-drag.ts](src/components/aftershoot/loupe/dock-drag.ts), [DockGrip.tsx](src/components/aftershoot/loupe/DockGrip.tsx) | Dragging blocks between panel and photo; reordering. |
| [mask-history.ts](src/components/aftershoot/loupe/mask-history.ts) | Bridges mask changes into the album undo stack. |
| [ai-masks.ts](src/components/aftershoot/loupe/ai-masks.ts) | Job queue, saved-result lookup, IndexedDB, worker calls. |
| [ai-mask-worker.ts](src/components/aftershoot/loupe/ai-mask-worker.ts) | Model inference. |
| [person-parts.ts](src/components/aftershoot/loupe/person-parts.ts) | The person part and landscape category lists. |
| [PhotoGL.tsx](src/components/aftershoot/loupe/PhotoGL.tsx), [edit-params.ts](src/components/aftershoot/loupe/edit-params.ts) | Applying each mask's sliders to pixels. |

[LoupeView.tsx](src/components/aftershoot/loupe/LoupeView.tsx) mounts it all. `MaskLayer` is always inside the photo; `MaskFloatingBlocks`, `MaskCanvasBar`, `MaskBrushBarV2` and `MaskVersionSelector` are mounted over the canvas only while the rail is `mask`. `MaskingPanel` is rendered by [LoupeRailPanel.tsx](src/components/aftershoot/loupe/LoupeRailPanel.tsx) in the 344px side panel, under the histogram.

### Concepts and data model

A photo has an ordered list of **masks**. A mask is built from one or more **components** (the UI just lists them; the code also calls them parts). Each component is one selection, combined with those before it.

```ts
type Mode = "add" | "subtract" | "intersect";

type Mask = {
  id: string; name: string;          // "Mask 1", "Mask 2", … (first free number)
  components: Component[];           // applied in order
  hidden: boolean; inverted: boolean;
  amount: number; adj: {…}; tintColor: string | null;   // stored, never read
};

type Component = {
  id: string; kind: ToolKind; label: string;
  mode: Mode; invert: boolean; shape: Shape;
  refine?: number;                   // range masks only (no UI)
  feather?: number; edge?: number;   // AI and Object parts: 0…100, −100…100
};
```

`Shape` is one of the following. All coordinates are fractions (0 to 1) of the photo as shot, so masks survive crop, rotate and zoom.

| Shape | Used by | Contents |
|---|---|---|
| `raster` | AI selections, Object | `ref` to a stored PNG (`ai:<file>:subject`, `ai:<file>:person:0:hair`, `ai:<file>:land:water`, `obj:<id>`), plus `extra[]`: later Object picks merged into the same part |
| `brush` | Brush | Strokes: points, size, feather, flow (shown as "Opacity"), erase |
| `linear` | Linear gradient | Start point (full strength) and end point (zero) |
| `radial` | Radial gradient | Centre, radii, rotation, feather (0 to 1) |
| `blobs` | Fake range masks, mocked removal scan | Outlines and a feather. No Masking UI creates these |

Three pieces of selection state in `UiState` drive most of the UI:

- `selMask` / `selComp`: the selected mask and part.
- `maskFocus`: set when the **mask itself** was clicked (row or dot) and not one of its parts. It decides whether Delete removes the whole mask or just the part.
- `tool`: the tool waiting for input, as `{ kind, mode, target }`. `target` is `"new"` or a mask id. Once a component is made the tool clears and the new part is selected.

Selecting a part also arms its tool. Selecting a Brush part makes the photo paintable straight away, an Object part makes drags add to that object, and a gradient part shows its handles.

Masks are keyed by `maskKeyFor(src, photoId)`: the photo id alone for Sample Album files (numeric names), `file#id` for everything else. Each duplicate in a stack has its own id, so its own masks.

### The version chooser

Every time Masking opens, a blocking chooser covers the photo (`MaskVersionSelector`): dark blurred backdrop, title "Choose masking version", three cards. The side panel is dimmed to 30% and inert; the tool rail still works. The last choice is highlighted and focused, so Enter re-picks it. There is no close button and Esc does not dismiss it. After picking, a pill reading "Version N ⌄" at the top centre of the canvas reopens it.

| | Version 1 | Version 2 | Version 3 |
|---|---|---|---|
| Card hint | "Floating masks list" | "Masks in panel, tool controls on canvas" | "Floating masks, tool controls in panel" |
| Masks list | Floats over the photo; can be docked | Always in the side panel | Floats; can be docked |
| Add / Subtract | Under the selected mask in the list | Bar on the canvas | Bar on the canvas |
| Brush / Object controls | Side panel, fixed | Floating bar on the canvas | Side panel; can be pulled out to float |
| Feather / Edge of an AI or radial part | Side panel | Side panel | Side panel; floats with the tool card |
| Block drag | Masks list only | Reorder all, nothing floats | Reorder all; Masks and tools can float |

Version 1 is the default. The panel order and floating positions are one shared layout, so a change made in one version carries to the others where it applies.

### Panel regions

#### Empty state: "CREATE MASKS"

Shown when the photo has no masks and no tool is in hand (`MaskTiles`).

1. **Subject, Sky, Background** icon tiles. Clicking one creates a mask immediately.
2. A list: **Brush, Object, Linear, Radial**, and **Landscape** when at least one landscape category other than sky was found.
3. **People**: a round face tile per person ("Person 1", "Person 2", left to right). The face crop uses the album's face detection when available, otherwise a head position estimated from the mask.

| State | What shows |
|---|---|
| Group still computing | Pulsing tile with a spinner and the label (Subject, Sky, Background, People); a spinner row for Landscape |
| Photo has no sky | A normal Sky tile; the first click turns it grey: "No sky found", tooltip "No sky found in this photo" |
| No people | Grey tile "No people found", tooltip "No people found in this photo" |
| No landscape, or only sky | The Landscape row is not there |
| Analysis failed | No message: whatever had not arrived keeps its spinner |

#### Masks list

`MaskListFloat` is used both floating and docked. It hides while a People or Landscape picker is open.

- **Header:** "MASKS" and a blue **+** ("Add mask"). The + menu lists Subject, Sky, Background; each person; landscape categories; then "Tools": Brush, Object, Linear, Radial. AI groups appear once ready.
- **Rows:** newest mask on top. There is no reordering.
- **Footer:** "Hide Overlay" / "Show Overlay" and "Delete masks".

**Mask row**, left to right: caret (fold / unfold parts), 40px black and white thumbnail, name, Invert, Hide / Show.

| Action | Result |
|---|---|
| Click row | Selects the mask as a whole; clicking again folds or unfolds it |
| Hover thumbnail | Previews that mask's overlay on the photo, even if hidden or with the overlay off |
| Double-click name | Rename inline (Enter or blur saves, Esc cancels, empty is ignored) |
| Invert icon | "Invert mask" / "Un-invert mask"; stays lit when on |
| Eye icon | "Hide mask" / "Show mask"; a hidden mask has a grey name, no effect and no overlay |
| Right-click | Rename, Duplicate, Duplicate and Invert, Intersect Mask With ▸, Delete |

"Intersect Mask With" opens a submenu of all nine tools and is the only way to intersect.

**Part rows** sit indented under the selected mask, newest on top: 24px thumbnail, label ("Subtract · Brush"; no prefix for Add or for the first part), Invert, and ✕ "Remove". Removing the only part deletes the mask. In Version 1 an **Add | Subtract** pair follows; each opens a menu of Subject, Sky, Background, People, Landscape, Object, Brush, Linear Gradient, Radial Gradient.

**Pending row.** A tool chosen for a new mask shows its row immediately (next name, empty thumbnail) with the tool name, plus "· Detecting…" while AI results are awaited. The old mask's sliders hide meanwhile so you cannot edit the wrong one.

**Delete masks.** Carets become checkboxes and the footer becomes "N selected · Cancel · Delete". Delete is disabled at zero.

**Collapsed card.** Floating only. The notch on the card's left edge, or dragging either side edge by 48px, folds it to a narrow strip: + button, thumbnails, tool icons for parts, icon-only footer. Rename, Invert and Hide are not on the strip (right-click still works).

#### Tool settings

A slightly lighter band (`#242424`) that appears when a brush or Object tool is in use or its part is selected (Versions 1 and 3), or when an AI or radial part is selected (all versions).

- **Brush / Object Box / Object Brush** (`BrushToolbarDocked`): collapsible title, Reset, a two-way switch, then sliders.
- **Selected AI part** (titled with its label, e.g. "Subject"): Feather and Edge.
- **Selected radial part**: Feather.
- Linear gradients have no settings.

#### Adjustment sections

White Balance, Light and Presence appear when a mask is selected. While the pointer is over them, `body.as-mask-adjusting` hides the overlay, pins, handles, floating cards and bars, so you see the edit itself. Each section header has a caret, an eye ("Toggle visibility", **does nothing**) and a working "Reset section".

#### Pickers

**People** (`PeoplePicker`): per person, a large "Person N / Whole person" tile, then "Or just some parts" and a grid of the parts found: Face Skin, Body Skin, Eyebrows, Eye Sclera, Iris and Pupil, Lips, Teeth, Hair, Clothes. Whole person and parts exclude each other. From a person's tile it lists only that person; from Add / Subtract it lists everyone. The first person is pre-ticked.

**Landscape**: a grid of the categories found: Sky, Water, Mountains, Vegetation, Natural Ground, Architecture, Artificial Ground. The first one that is not sky is pre-ticked.

Hovering a tile previews just that area on the photo; otherwise the photo shows everything ticked. The footer has Cancel and Create, plus "Create separate masks" when making a new mask (otherwise everything goes into one). Empty copy: "No people detected", "No landscape detected".

#### Panel footer

Shared with the other editing tools: Sync (or Paste), sync settings, Reset, and "Reset All" behind the chevron. See Undo and Sync below for how they treat masks.

### Dragging blocks and sliders

| Drag | How |
|---|---|
| Masks list or tool card out of the panel | Pill handle above the title. A copy follows the pointer; the canvas gets a blue outline; it stays where dropped |
| Back into the panel | Drop on the panel; a blue line shows where it will land |
| Snap to corner | Dropping within 24px of the canvas top-right puts it in the default spot, 5px from the edges. Masks and tool cards stack there |
| Reorder panel blocks | Six-dot grip in the left gutter (always visible; Versions 2 and 3) |
| Reorder sliders in a section | Six-dot grip shown on hover; stays within its section |

A drag starts after 4px. Esc, or releasing somewhere invalid, puts the block back. Floating cards are kept inside the canvas on resize.

### Tools

| Tool | How to use it | Creates |
|---|---|---|
| Subject, Sky, Background | One click | An AI part; Feather 0, Edge 0 |
| People, Landscape | Tick in the picker, Create | One AI part per tick |
| Object Box | Drag a box (at least 1% of the photo each way) | An Object part from MobileSAM |
| Object Brush | Paint roughly over the object | Same; up to 12 points along the stroke guide the model |
| Brush | Paint | A brush part; later strokes join it while it is selected |
| Linear | Drag from full strength to zero. A click makes one 25% of the height downwards | A linear part |
| Radial | Drag out from the centre. A click makes a circle, radius 18% of the width | A radial part, feather 50 |

Every armed tool shows a hint chip at the top of the photo, with "Esc to cancel":

| Tool | Hint |
|---|---|
| Linear / Radial | "Click and drag to draw a Linear Gradient" / "…Radial Gradient" |
| Object Box | "Drag a box around the object" |
| Object Brush | "Paint over the object · [ ] size" |
| Brush | "Paint on the photo · Alt to erase · [ ] size" |
| Eraser | "Eraser · hold Alt for Brush" (Alt held: "Eraser · release Alt for Brush") |

#### Brush

| Control | Range | Starts at | Double-click / label reset goes to |
|---|---|---|---|
| Brush / Eraser | switch | Brush | |
| Brush Size | 1 to 200 (0.4% to 40% of photo width) | 25 | 50 |
| Feather | 0 to 100 | 50 | 0 |
| Opacity | 0 to 100 (minimum 1% applied) | 100 | 100 |
| Reset | | | **Deletes the whole brush part** |

- Size, feather, opacity and the Brush / Eraser choice are remembered across reloads. They apply to new strokes; existing strokes do not change.
- The brush keeps its **on-screen** size when you zoom, so at 4× it covers a quarter as much of the photo.
- The Eraser removes only that brush part's own paint. To cut into the rest of the mask, use Subtract → Brush.
- Clicking the lit Brush or Eraser button switches the tool off but keeps the part selected.
- Cursor: solid ring for size, dashed ring where the feather ends, "+" in the centre when painting grows the mask and "−" when it shrinks it (reversed for a Subtract brush). Hovering brush settings shows the ring in the middle of the visible photo.

#### Object

The switch picks **Box** or **Brush** (how you select), with Feather (0 to 100) and Edge (−100 to 100, shrink / grow), plus Brush Size for Object Brush. While the model runs a centred chip reads "Selecting object…". With an Object part selected, further picks are **added to that part**. There is no control for erasing from it; use Subtract → Object. Feather and Edge also become the values for the next object, until reload.

#### Linear gradient handles

Three parallel lines: start, centre, end. The blue square moves it. The centre line rotates it at a fixed length. The start and end lines (and circles on them) rotate and stretch it evenly about the centre. Handles run past the photo's edge, and a new gradient can start outside the photo.

#### Radial gradient handles

Blue centre moves it; four white dots resize one axis; the ring resizes both; the purple handle above rotates; the dot on the dashed inner ring sets feather; the small white button inverts this part.

#### Floating brush bar

`MaskBrushBarV2` (Version 2) starts at the top right and snaps to any canvas edge, vertical at the sides and horizontal at the top and bottom. Version 3's floating tool card, when folded (its default), has the same controls. Each setting is a small cell: drag sideways to change it (Shift for fine), scroll by 1 (Shift 10), arrow keys, double-click to reset; a slider pops out on hover. The Version 2 bar unmounts whenever no brush or Object tool is in use, so its position and folded state are forgotten.

#### Canvas Add / Subtract bar

`MaskCanvasBar` (Versions 2 and 3): grip, Add ⌄, Subtract ⌄, Invert, Hide, ✓ "Done", delete. It appears only after you do something (pick a tool, select or change a mask), just under the mask's dot, and can be dragged by its frame. It hides while drawing. Done hides it; clicking a dot brings it back. The delete tooltip says exactly what will go: "Delete Brush" or "Delete mask".

### Keyboard and mouse

These are hardcoded in `MaskLayer` and active while Masking is open.

| Input | Action |
|---|---|
| ⇧B / ⇧M / ⇧R / ⇧S | New Brush / Linear / Radial / Subject mask |
| O | Overlay on / off |
| ⇧O | Next overlay mode |
| H | Pins on / off |
| [ and ] | Brush smaller / larger (15% steps) |
| Hold ⌥ / Alt | Flip Brush and Eraser |
| Esc | Cancel the tool or picker, else deselect the part. Never leaves the Loupe |
| Delete / Backspace | Delete the selected part, or the mask if the mask itself is selected |
| ⌘Z / ⇧⌘Z | Album undo / redo |
| M | Back to Manual Editing |
| Scroll, brush in hand | Brush size. Pinch or ⌥-scroll still zooms |
| Hold Space and drag | Pan when zoomed |
| ⌘-drag (Ctrl on Windows) | Zoom to a rectangle |

⇧B overrides the app-wide Background Changer key here. The Keyboard Shortcuts window also lists Masking keys that are **not wired up**: K (enable / disable brush), B (add brush mask), ⇧[ and ⇧] (softness), and ⇧ to pan (it is Space). Rebinding any key in that Masking block has no effect.

### Overlay and pins

The overlay shows the selected mask. It is hidden when the mask is hidden, when the overlay is off, when a tool is armed for a new mask, and while the pointer is on the sliders. In Masking it always starts **on**, red `#ff3b30`, 50%.

⇧O cycles five modes. This is the only way to change mode, and there is no UI for colour or opacity. The mode returns to Color Overlay on reload.

| Mode | Rendering |
|---|---|
| Color Overlay | Red at 50% over the selection |
| Color Overlay on B&W | Same over a greyscale photo |
| Image on Black / White | Black or white at 60% over everything **outside** the selection |
| White on Black | The mask itself |

Pins are 14px dots with a white ring: blue for the selected mask, dark for the others, half opacity if hidden. Gradient masks use a gradient pin, and the selected mask shows one for every gradient in it. A pin sits at the selection's centre (first point for a brush) and moves inside the crop when the photo is cropped. Pins hide while a tool is armed or you are dragging.

### Compositing

`maskCanvas` builds a canvas 640px wide where alpha is the mask:

1. Each part is drawn alone (`coverage`): raster with Edge then Feather, gradient, or brush strokes. Eraser strokes cut only that part. The part's own Invert is applied.
2. Parts combine in order: Add draws over (`source-over`), Subtract cuts out (`destination-out`), Intersect keeps the overlap (`destination-in`).
3. The mask's Invert is applied last.

Details:

- **Edge** blurs by up to 2% of the width and re-thresholds the alpha. **Object / AI Feather** blurs by up to 2.5% of the width.
- **Brush:** Size is the solid core. Feather fades outward by feather × radius.
- **Speed:** results are cached by object identity. Components are replaced, never mutated; keep it that way or caches go stale. The stroke in progress is drawn incrementally.

### Adjustments

All 13 sliders change pixels. Values are stored in the album history as `mask:<maskId> · <section>/<label>`, per photo.

| Section | Slider | Readout | Default |
|---|---|---|---|
| White Balance | Temperature | 0 to 10000 | 7000 |
| | Tint | ±100 | 0 |
| Light | Exposure, Contrast, Highlights, Shadows, Whites, Blacks | ±100 | 0 |
| Presence | Texture, Clarity, Dehaze, Vibrance, Saturation | ±100 | 0 |

Each is normalised to −1…+1 (`maskParamsOf`) and used in the `local()` shader function:

- Temperature scales red up and blue down by up to 42%, Tint scales green by up to 30%, both luminance-normalised in linear light.
- Exposure is ±2 stops (the global slider is ±3).
- The rest share the global edit's `lightPresence()` formula.

Masks run **after** all global edits, including the tone curve, one after another in list order: `mix(photo, adjusted, maskAlpha)`. A mask is only sent to the GPU if it is visible and at least one slider has moved, and **only the first eight such masks are applied**. Filmstrip and grid thumbnails use the same renderer and limit. Without WebGL2, `maskLook` approximates the result with CSS filters and colour washes. The Before view drops mask adjustments.

Slider interaction is the shared `SliderRow`: hover to focus, ↑ / ↓ to nudge (⇧ for 5×), Tab to move between sliders, double-click or click the "Reset" label to reset.

### AI pipeline

#### Order of work

Opening Masking calls `ensureAnalysis` for the photo on screen and queues the rest of the album in the background. For each photo:

1. Use the shipped file `public/ai-masks/<file>.json` if present.
2. Otherwise use IndexedDB (`analysis:v4:<file>`).
3. Otherwise run the models in stages, showing each group as it lands: Subject + Background, then Sky + Landscape, then People.

Photos are analysed one at a time; the current one jumps the queue, and saved results load without waiting. A chip at the bottom left of the photo reads "Finding Subject, Landscape, People…" and shrinks as groups arrive. New results go to IndexedDB. On the dev server they are also POSTed to `/__ai-masks/<file>` and written into `public/ai-masks` ([vite.config.ts](vite.config.ts)), for simple file names only.

#### Models

All in `public/models`, run with ONNX Runtime Web from `public/ort`.

| Purpose | Model | Notes |
|---|---|---|
| Subject | `rmbg-1.4.quant` | Soft mask. Falls back to `u2net.quant` on error |
| Background | none | Inverse of Subject |
| Sky, Landscape | `segformer-ade-b4.quant` | ADE20K classes grouped into 7 categories; needs at least 0.3% of the photo |
| Faces | `yolov8n-face-lindevs` | Confidence 0.65 or higher |
| People | `yolov8s-seg` + `nms-yolov8`, then `mobile_sam_*` | Score 0.25 or higher, and the box **must overlap a detected face** |
| Person parts | `segformer-clothes.quant`, `face-parsing.quant` | Sclera / iris and teeth are split by brightness |
| Object | `mobile_sam_encoder` / `_decoder` | The photo is encoded when Masking opens, so the first pick is quick |

Masks are PNGs at up to 1024px on the long side with the selection in alpha.

#### Runtime

**CPU (WASM) only.** WebGPU was tried and removed; a comment in `session()` says its setup could stall every model. It uses up to 8 threads when the page is cross-origin isolated (headers set in `vite.config.ts` for dev and Vercel), otherwise one. The Subject and Landscape models run in their own worker, recycled every 8 photos to limit memory; People and Object use a second worker.

#### When things fail

| Failure | Result |
|---|---|
| RMBG fails | U2Net is used |
| Landscape model fails | Treated as nothing found, and saved that way ("No sky found") |
| Another stage throws | Logged; remaining tiles keep spinning; retried when you return to the photo or reopen Masking |
| Object pick fails | Chip disappears, logged to the console, no message |
| People / Object worker crashes | Pending calls fail; a new worker starts on the next call |
| Subject / Landscape worker crashes | Not handled: that worker has no `onerror`, so its job, and the queue behind it, would wait forever. Photos with saved results still load |

### Undo and redo

The album history only stores numbers, so `useMaskHistory` snapshots a photo's mask list and records the snapshot id under `mask:state`. A change is recorded 250ms after it settles and only once the pointer is up, so a whole stroke or handle drag is one step. History rows read like "Mask 1 : New · Subject", "Mask 1 : Subtract · Brush", "Mask 1 : Invert", "Mask 1 : Delete". Slider moves are separate steps. Selection, overlay and brush settings are not undoable.

**Reset** in the panel footer clears the photo's `mask:` keys: sliders go to default and masks return to **how they were when the photo was first opened this session**. Masks made in an earlier session therefore stay, and Reset is disabled if no `mask` key is stored.

Many sample photos carry seeded history such as "Mask : Subject · +0.4 Exposure". It is only a history row (and an "Edited" tag); no mask exists.

### Sync and paste

"Masking" in Sync Settings is on by default and copies every `mask:` key. It does not work:

- Slider values arrive keyed to mask ids that do not exist on the target.
- `mask:state` arrives as the **source** photo's snapshot id. On a target not yet opened this session, nothing happens. On one already opened, `useMaskHistory` restores that snapshot to the *source* photo, which can silently roll back newer mask changes there.
- The target is tagged "Edited" regardless.
- After a sync, undoing the first new mask on that target does not remove it, for the same reason.

These follow from reading `useMaskHistory` and `syncEffects`; they were not run. Object Removal's [patch-sync.ts](src/components/aftershoot/loupe/patch-sync.ts) solves the same problem correctly and is the pattern to copy.

### What is stored where

| Where | Key | Contents |
|---|---|---|
| localStorage | `rawux.masks.v1` | All masks (and removals) per photo; written 250ms after a change |
| localStorage | `rawux.maskUi.v1` | Brush settings, pins on / off (overlay is written but ignored for Masking) |
| localStorage | `rawux.maskVersion.v1` | Chosen version |
| localStorage | `rawux.maskPanel.v1` | Block order, floating positions, folded tool card |
| localStorage | `rawux.maskList.v1` | Masks card collapsed. `docked` is only a legacy seed |
| localStorage | `rawux.maskSliderOrder.v1` | Slider order per section |
| IndexedDB | `rawux-ai-masks`, store `kv` | `analysis:v4:<file>`, `obj:<id>` |
| Memory only | | **Slider values**, undo history, snapshots, selection, folded rows, overlay mode, Object Feather / Edge defaults, sync settings |

Object selections exist only in that browser's IndexedDB. If it is cleared, the mask row remains but the part is empty.

### User flows

**Brighten a subject**
1. Open a photo in the Loupe, press M, pick a version.
2. Click **Subject**. "Mask 1" appears, selected, with a red overlay and a dot.
3. Move onto the sliders (the overlay fades) and raise Exposure.

**Remove an arm from the subject mask**
1. Select the mask. Choose Subtract → Brush (in the list in Version 1, on the canvas bar in 2 and 3).
2. Paint. The first stroke creates a "Subtract · Brush" part; the cursor shows "−".
3. Went too far: hold ⌥ or choose Eraser and paint back.

**Whiten teeth on two people, separately**
1. With no masks yet, click a person tile, untick Whole person by ticking **Teeth**, then Create.
2. Click + in the Masks header, choose the other person, and repeat.

**Darken the sky towards the top only**
1. Click **Sky**.
2. Right-click the mask → Intersect Mask With → Linear Gradient, and drag from the top down.
3. Lower Exposure.

**Select an object**
1. Choose **Object**, drag a box, wait for "Selecting object…".
2. Missed a bit: drag another box; it joins the same part.
3. Tune Feather and Edge.

**Delete several masks**
1. Click "Delete masks", tick them, click Delete. One undo brings them all back.

### Gotchas / incomplete

**Bugs and data loss**
- Slider values are lost on reload while masks remain.
- Sync and paste do not copy masks (see above).
- Duplicate and Duplicate and Invert copy the shape but **not the slider values**, because those are keyed by mask id.
- Deleting the first part can leave a Subtract or Intersect part first. It then has nothing to act on, the mask is empty, and the row hides its mode label.
- A ninth adjusted mask is silently ignored.
- Intersecting with several people or landscape areas at once intersects them one by one, leaving only where they all overlap (usually nothing).
- Esc does not cancel Subject, Sky or Background while "Detecting…"; the part is still added when the result arrives. People and Landscape chosen from Add / Subtract give no waiting feedback, and the picker opens later.
- Reset in an Object section does not reset Feather or Edge. It does nothing, unless the mask's last part is an Add brush, in which case it deletes that brush.

**Rough edges**
- The version chooser appears on every open. It is a prototype device and should go once a version is chosen. Masking keys still act behind it.
- Someone facing away, or with a small or blurred face, is not detected as a person. 34 of the 104 shipped photos have no people.
- Slider resets for Brush Size and Feather go to 50 and 0, not the starting 25 and 50.
- The hint and status chips sit inside the zoomed photo, so they scale with it, and the hint can sit under the "Version N" pill.
- Mask Temperature is neutral at 7000; the global slider is neutral at 5000.
- `photoFileKey` drops a trailing `-xxxxxx` from file names (to ignore build hashes), so real names like `IMG-123456.jpg` could collide.
- Comments at the top of `mask-store.ts` describe detections as dummy shapes with a fake delay. That is out of date.

**Present in code but not reachable** (checked by searching for usages)
- Colour Range, Luminance Range and Depth Range: random blobs, never offered in a menu.
- `ToolOptions`, `BrushOptions`, `ObjectOptions`, `ObjectEdgeOptions`, `Segmented`: behind `SHOW_TOOL_SETTINGS = false`.
- `PRESETS` ("Brighten Subject", "Whiten Teeth" …), `applyPreset`, `setAdj`, `resetAdj`, `moveMask`, `deleteAll`, `maskSvg`, `analysisInfo`, `getMaskVersion`.
- `Mask.amount`, `adj` and `tintColor`; `brush.autoMask`; `objectErase` (nothing turns it on).
- `BrushToolbar`'s tool-switcher pill, right-click settings menu, and `dock` / `initialPos` props; `panelDrop` and `panelDropHover`.
- "AI Masking" options in the grid's AI Editing panel, Edit Settings and Tethering are separate mock settings and never create a mask.

## Retouch and object removal

Loupe has two separate tools that people casually call "Retouch":

| Rail tool | Rail key | Shortcut (default) | Panel | What it does |
|---|---|---|---|---|
| **Retouching** (smiley icon) | `retouch` | `⇧F` | [RetouchPanel.tsx](src/components/aftershoot/loupe/RetouchPanel.tsx) | Skin, teeth, eye and hair sliders. **UI only: no pixel changes.** |
| **Object Removal** (eraser icon) | `patch` | `⇧J` | [PatchPanel.tsx](src/components/aftershoot/loupe/PatchPanel.tsx) | Paint, box or auto-detect something and remove it. **Pixels really change** (an AI model fills the area). |

Both are in the Edit & Retouch app tab, defined in `LOUPE_TOP_RAIL` in [loupe-rail-config.tsx](src/components/aftershoot/loupe/loupe-rail-config.tsx). The shortcuts work from any tab or view: they switch to Edit & Retouch, open Loupe and open the tool (`TOOL_TAB_SHORTCUTS` in [index.tsx](src/routes/index.tsx)). They follow the Keyboard Shortcuts modal's mapping, and do nothing while a dialog or menu is open. A share link opens them with `tool=retouching` or `tool=object-removal`.

Clicking the active rail icon collapses or reopens the 344px side panel. Collapsing it does not leave the tool, so the canvas tools stay live. The histogram that heads the Edit, Crop and Masking panels is not shown for these two.

**Naming trap.** In code, "patch" is Object Removal. The version chooser says "Choose retouching version" and lives in `retouch-version.ts`, but it belongs to **Object Removal**, not to the Retouching tab.

### File map

| File | Role | Mounted? |
|---|---|---|
| [RetouchPanel.tsx](src/components/aftershoot/loupe/RetouchPanel.tsx) | Retouching panel | Yes |
| [PatchPanel.tsx](src/components/aftershoot/loupe/PatchPanel.tsx) | Object Removal panel | Yes |
| [RetouchVersionSelector.tsx](src/components/aftershoot/loupe/RetouchVersionSelector.tsx), [retouch-version.ts](src/components/aftershoot/loupe/retouch-version.ts) | Prototype version chooser and its store | Yes, Object Removal only |
| [removal-tools.ts](src/components/aftershoot/loupe/removal-tools.ts) | The three tools (id, label, icon) and which is active | Yes |
| [RemovalCanvas.tsx](src/components/aftershoot/loupe/RemovalCanvas.tsx) | Canvas pieces: fills, Cancel / Remove bar, pins, edit bar | Yes |
| [RemovalParts.tsx](src/components/aftershoot/loupe/RemovalParts.tsx) | Panel pieces | Only `RemovalToolTile` |
| [MaskLayer.tsx](src/components/aftershoot/loupe/MaskLayer.tsx) | Canvas shared with Masking: pointer, keys, cursor, overlay | Yes, with `scope="removal"` |
| [mask-store.ts](src/components/aftershoot/loupe/mask-store.ts) | Data and actions, shared with Masking | Yes |
| [inpaint.ts](src/components/aftershoot/loupe/inpaint.ts), [inpaint-worker.ts](src/components/aftershoot/loupe/inpaint-worker.ts) | Fill cache, baked photo, and the model worker | Yes |
| [patch-sync.ts](src/components/aftershoot/loupe/patch-sync.ts) | Copies manual patches between photos | Yes |
| [album-removal.ts](src/components/aftershoot/loupe/album-removal.ts) | Album-wide find and remove | **No: nothing imports it** |

### Retouching panel

`RetouchPanel` contains, top to bottom:

1. **Subject chips**
2. **"Show face frames"** checkbox
3. **"Presets"** row
4. Seven collapsible slider sections
5. The shared pinned footer (Sync, gear, Reset, chevron)

#### Subject chips, face frames and presets

| Control | Default | Behaviour | Real effect |
|---|---|---|---|
| All Subject, Masculine, Feminine, Elderly, Child | All Subject | Single choice | None. Sliders do not change with the subject. Not saved: resets when the panel unmounts |
| Individual | On | Independent toggle, so it can be on alongside another chip | None, not saved |
| Show face frames | Off | Checkbox | None: nothing reads it, no frames are drawn |
| Presets | "Select Retouch Preset" (muted) | Underlined link that opens a browse panel, **only when the `browsePanels` flag is on** (⋮ menu in the app bar, off by default). With the flag off the click does nothing | Stores the name as one history step. It moves no sliders |

With the flag on, a 264px flyout titled **"Retouching Presets"** opens to the left of the side panel (`RetouchPresetsBrowser` in [BrowsePanels.tsx](src/components/aftershoot/loupe/BrowsePanels.tsx)):

- Header: `+` ("Create retouching preset") and `✕` ("Close Retouching Presets").
- Search field: placeholder "Search Presets". Empty result: "No presets found".
- Tabs: **Recommended** (a flat list) and **Yours** (groups "Favorite" and "Created").
- Recommended items: Face Pop, Glare Reduction, Student Portraits, Face Clean Up, Anti Aging, Wedding Radiance, Glamour Finish, Hair Clean Up, NewBorn Shoots, Pro Headshots, Most Used Sliders.
- Created items: My Retouch 1, Soft Skin Studio, Bridal Glow.
- Each row has the name, a fixed "All Subjects" tag and a heart. Clicking applies it; clicking the applied one removes it. The applied row also shows an **Amount** slider (default 50). The amount is stored but does nothing.
- `+` adds "New Retouch Preset 1", 2 and so on (up to 30, this session only), applies it, and jumps to Yours. It does not capture slider values.

#### Sliders

Every slider runs 0–100, defaults to 0 and fills from the left. **None changes pixels.** The renderer's `editParamsOf` ([edit-params.ts](src/components/aftershoot/loupe/edit-params.ts)) reads only Edit values and never `retouch:*`.

| Section | Sliders |
|---|---|
| Face Blemish | Acne, Freckle, Spots |
| Face Wrinkles | Smile Lines, Forehead |
| Teeth | Brighten, Whiten |
| Face Skin | Smoothen, Brighten, Remove Shine |
| Eyes | Brighten, Eyebags, Glass Glare |
| Hair | Flyaway |
| Body Skin | Blemish, Smoothen |

What does work is the value handling, shared with the Edit panel (`SliderRow` in [slider-primitives.tsx](src/components/aftershoot/loupe/slider-primitives.tsx)):

- Drags snap in steps of 2. Double-clicking the track resets to 0.
- Hovering a row highlights it. On a moved slider, hovering the label turns it into "Reset".
- `Tab` / `⇧Tab` cycle through sliders. `↑` / `↓` change by 1, with `⇧` by 5. `Esc` lets go.
- Values are stored per photo in the album history as `retouch:<Section>/<Label>`. One drag, or one burst of arrow presses, is one undo step, shown like "Face Skin · Smoothen : 32".
- Each section header has a collapse caret, an eye ("Toggle visibility", **no-op**) and a reset arrow ("Reset section", works, one undo step).

The demo data already gives many photos non-zero Retouching values (`PAST_OPS` in [album-history.ts](src/components/aftershoot/history/album-history.ts)). So photos can open with sliders moved and a "Retouched" tag although nothing looks different.

### Object Removal: concepts and data model

All in [mask-store.ts](src/components/aftershoot/loupe/mask-store.ts). Object Removal shares Masking's store. `ui.scope` (`"mask"` or `"removal"`) decides which list the canvas works on.

| Term | Meaning |
|---|---|
| **Component** | One drawn or detected shape: brush strokes, an AI object mask, or an outline. Each has a mode, `add` or `subtract`. Coordinates are 0–1 of the photo |
| **Removal** | A saved patch: `id`, `name` ("Removal 1"…), `components`, `hidden`, `done`, `smart` |
| **`done`** | The components as they were when last removed. This is what is filled on the photo |
| **Pending** | `components` differs from `done` (`removalPending`): there are unsaved edits |
| **Draft** | The new patch being drawn, before Remove. One at a time, for the current photo, in memory only (`DRAFT_ID = "draft"`) |
| **Manual patch** | A removal without `smart` |
| **Smart removal** | A removal with `smart: true`, made by Auto remove distractions |
| **Fill** | The generated image for one removal |

Removals belong to a photo key from `maskKeyFor`: the photo id for the Sample Album, and `file#id` for other albums. Every duplicate of a photo has its own removals.

Masking and Object Removal each keep their own brush size, overlay and pin settings (`stash`), so changing one does not affect the other. Object Removal's brush feather (0.5) and flow (1) are fixed by `REMOVAL_BRUSH`; only Size is adjustable.

### Version chooser

`RetouchVersionSelector` opens **every time** Object Removal is opened. It covers the photo with a dark blurred layer and a centred card titled "Choose retouching version". Meanwhile the side panel is inert and at 30% opacity.

| Version | Hint in the card | Difference |
|---|---|---|
| **Version 1** (default) | "Cancel / Remove on a drawn patch" | The draft's bar has only Cancel and Remove. The bar hides while a tool is in hand |
| **Version 2** | "Add / Subtract on a drawn patch before removing" | The draft's bar also has **Add ▾** and **Subtract ▾**, so a patch can be refined before the first Remove. The bar stays up while a tool picked for the draft is in hand |

That bar is the only difference. The panel, tools, fill, pins, edit bar and auto removal are the same in both.

The previous choice is highlighted. The card closes only by picking a version: there is no close button, and `Esc` or clicking outside does not close it. Afterwards a pill ("Version 1 ⌄" or "Version 2 ⌄") at the top centre of the canvas reopens it. The choice is saved in `rawux.retouchVersion.v1`.

### Object Removal panel

#### Manual Patch

- Header: **"MANUAL PATCH"** (shown uppercase by CSS), with an info icon whose tooltip is "Use Sync Settings to apply these patches to multiple images".
- Reset button on the right: tooltip "Reset manual patches". Disabled when there is no manual patch and no draft.
- Three tool tiles, each 88px wide:

| Tile | Gesture | Cursor | Hint at the top of the photo |
|---|---|---|---|
| **Brush** | Drag to paint; click for a dab | Brush ring | "Brush · Add · hold ⌥ to subtract · [ ] size" |
| **Object Brush** | Paint roughly over an object; on release the AI selects it | Brush ring with + | "Paint over the object · [ ] size" |
| **Object Box** | Drag a box; on release the AI selects the object in it | Crosshair | "Drag a box around the object" |

While a tool is armed, the hint also shows "Esc to cancel".

- Clicking a lit tile puts the tool down.
- **Brush stays lit after a stroke**, so you can keep painting into the same part. **Object tools switch off after each successful pick**; click the tile again for another.
- With a removed area open from its pin, a tile draws into that area. Otherwise it draws into the draft (`panelTarget`).
- Under the tiles, when Brush or Object Brush is active, there is a **Size** slider: 1–200, reset value 50. The stored default is 0.05 of the photo width, so it first reads **25**, not 50.
- Once a finished manual patch exists, a note appears: "Click a patch dot on the image to edit it".

#### Auto remove distractions

- Header: **"AUTO REMOVE DISTRACTIONS"**, info icon ("Use Sync Settings to remove these from multiple images"), a **Beta** tag, and a reset button ("Reset auto removals").
- Text: "Pick the objects to find and remove from this image".
- Four checkboxes, all off by default: **Exit signs, Fire alarms, Thermostats, Fire extinguishers**.

| Row state | Looks like |
|---|---|
| Not ticked | Plain checkbox |
| Ticked, scanning or removing | Ticked, with a spinner and "Finding" on the right |
| Removed | Ticked, no status text |
| Scanned and not on this photo | Dimmed, disabled, "Not found" in italics |
| Any removal running | All checkboxes disabled |

**Detection is mocked.** `detectObjects` invents positions from a seeded random generator based on the photo key. It never looks at the image, so ticking "Exit signs" removes one or two blobs at arbitrary spots. A type is absent about 40% of the time. The result is always the same for a given photo. **The fill of those blobs is real.**

How a tick runs (the main effect in `PatchPanel`):

1. The first tick on a photo starts the scan: a fixed 1.4 s delay with a "Finding distractions…" chip at the bottom left of the photo. Results are saved, so it happens once per photo.
2. All pending objects of the ticked types are filled together, behind a centred chip: "Removing object…" or "Removing N objects…".
3. Each object becomes its own smart removal with its own pin. There is no success toast.
4. If a ticked type is not on the photo, its tick comes off and a toast says, for example, "No exit signs found". If the scan finds nothing at all, "No distractions found" is also sent; only one toast shows at a time.

Unticking a type brings those objects back, with the toast "Exit Signs reset" and Undo. The section reset clears all ticks and smart removals, with the toast "Auto removals reset" and Undo.

#### Footer

The standard editing footer (`EditingPanelFooter` in [LoupeRailPanel.tsx](src/components/aftershoot/loupe/LoupeRailPanel.tsx)). For Object Removal, **Reset** clears stored ticks and synced-patch markers, *not* the removals themselves. See Gotchas.

### On the photo

#### Cursor and overlay

- The brush cursor has a solid ring (the size), a dashed outer ring at 1.5× (the fixed feather), and a centre mark: **+** when painting adds area, **−** when it takes area away. It stays the same size on screen at any zoom, so zooming in paints finer.
- The current draft or open removal always shows a red overlay (`#ff3b30`, 50%).
- Object Box shows a dashed white marquee. Object Brush shows a translucent red stroke.
- Bars and pins hide while you drag. Pins also hide while a tool is armed.

#### Draft bar (`RemovalActionBar`)

A floating bar that appears 12px below where the last drag ended, flips above when there is no room, and stays within the canvas. It can be dragged by its grip or frame and then stays put until the draft ends.

| Control | Version | Action |
|---|---|---|
| Add ▾ | 2 | Menu of the three tools; adds a part. The tool in use is ticked |
| Subtract ▾ | 2 | Same menu; the part cuts from the draft |
| Cancel | Both | Clears the draft. No toast, but `⌘Z` brings it back |
| Remove | Both | Fills and saves. Disabled while anything is busy |

#### Pins (`RemovalPins`)

An 18px blue dot with a white border sits in the middle of each removed area, manual or smart. Hover shows the tooltip "Click to edit" and the area's red overlay. Click opens its edit bar; click again closes it.

#### Edit bar (`RemovalEditBar`)

Opens under the pin, in both versions. It can be dragged, and it hides while drawing or busy.

| Control | Action |
|---|---|
| Add ▾ | Pick a tool; what you draw is added to this area |
| Subtract ▾ | Pick a tool; what you draw is taken away, bringing the original back there |
| ↺ "Clear Selection" | Drops unsaved changes. Disabled when there are none |
| ✓ "Save changes" / "Done" | With changes: refills and saves. Without: closes |
| Bin, "Delete removal" | Brings the original back, with a "Deleted" toast and Undo |

### Draft → remove → edit → save lifecycle

1. **Draw.** The first stroke or pick creates the draft. More strokes and picks add to it.
2. **Remove** (`removeDraft`). "Removing object…" shows until the fill is ready. Then the draft becomes a removal, its pin appears, nothing is selected, and the toast "Removed" with Undo shows. Undo takes it off and restores the draft.
3. **Edit.** Click the pin and draw with Add or Subtract. The photo keeps showing the previous fill; only the red overlay changes.
4. **Save** (`removeArea`). "Saving changes…" shows, a new fill replaces the old one, and the bar closes. There is no toast.
5. **Clear Selection** (`cancelArea`) returns to the last saved shape.

**Leaving discards work without asking.** Switching photo, choosing another rail tool or leaving Loupe drops the draft and any unsaved edits. Removals already applied stay.

If the draft changes while its fill is running, the result is dropped silently and the draft stays (`removeDraft` compares the components). Painting is not blocked during "Removing object…", so one extra stroke triggers this.

### Keys and gestures

Handled in `MaskLayer` while Object Removal is open, including when its panel is collapsed. They are ignored while typing in a field.

| Input | Action |
|---|---|
| `Enter` | No tool armed: Remove the draft, or save a changed area |
| `Esc` | Puts the armed tool down; pressed again, stops the brush. It does not close the edit bar and does not leave Loupe |
| `Delete` / `Backspace` | Deletes the selected part, else the selected removal |
| `⌘Z` / `⇧⌘Z` | Draft's own undo / redo while a draft exists; otherwise the album's |
| `⌥` held | Brush paints the other way: takes away from an adding brush, gives back on a subtracting one |
| `[` / `]` | Brush size down / up by 15% |
| Two-finger swipe or wheel | Resizes the brush while Brush or Object Brush is active |
| Pinch, `⌥` + wheel | Zooms the photo |
| `Space` held + drag | Pans |
| `⌘` / `Ctrl` + drag | Marquee zoom |
| `H` | Shows / hides pins |
| `O`, `⇧O` | Toggles the overlay / cycles its style. `O` has no visible effect here, because the selected area always shows |

Clicking the photo does not zoom in this tool. Right-click opens the general photo menu; there is no removal-specific menu.

### Chips and toasts

| Copy | Where / when |
|---|---|
| "Selecting object…" | Centre chip, Object Brush or Box running |
| "Removing object…", "Removing N objects…" | Centre chip |
| "Saving changes…" | Centre chip |
| "Finding distractions…" | Bottom-left chip, first scan of a photo |
| "Removed" · Undo | Draft removed |
| "Deleted" · Undo | Removal deleted |
| "Manual patches reset" · Undo | Manual section reset |
| "Auto removals reset" · Undo | Auto section reset |
| "Exit Signs reset" (or another type) · Undo | Type unticked |
| "No distractions found" | Scan found nothing |
| "No exit signs found" (or other types) | Ticked type absent |

These toasts sit at the bottom centre of the photo area. They last 5 s with an Undo button and 2.6 s without. Model failures show **no** message, only a console entry.

### Fill pipeline

#### Models

| Model in `public/models` | Size | Used for |
|---|---|---|
| `migan_pipeline_v2.onnx` (MI-GAN) | 28 MB | Filling the removed area |
| `mobile_sam_encoder.onnx` + `mobile_sam_decoder.onnx` | 28 MB + 16.5 MB | Object Brush and Object Box selection |

Everything runs in the browser through ONNX Runtime from `public/ort`, in web workers. **It is CPU (WASM) only; there is no WebGPU path.** It uses up to 8 threads when the page is cross-origin isolated, else one. The dev server and the Vercel config in [vite.config.ts](vite.config.ts) send the headers for that. No image leaves the browser.

Opening the panel preloads MI-GAN (`warmInpaint`). Opening the tool also loads MobileSAM and encodes the current photo (`warmObjectModel`), so the first uses are quicker.

#### Steps (`ensureFill`, then `inpaint` in the worker)

1. **Crop.** Take the area's bounding box and pad it on every side by half its larger dimension, at least 4% of the photo width, clamped to the photo.
2. **Mask.** Render the components at 640px wide and cut to the same crop.
3. **Scale.** The crop runs at its own resolution, scaled down only if its longest side is over 1536px.
4. **Hole.** Any pixel with more than a trace of mask (alpha over 8 of 255) is filled, so the soft edge is covered too.
5. **Run.** MI-GAN gets the crop and mask and returns the filled crop as a PNG. Requests run one at a time.
6. **Blend.** The fill is drawn under the removal's own mask, whose soft edge blends it in.

#### Where the fill is shown

- **Loupe, WebGL (normal).** `useRetouchedSrc` bakes all visible fills into a full-size copy of the photo, which becomes the source for edits and masks. So edits apply on top of the retouched photo.
- **Loupe, WebGL unavailable.** `RemovedFills` draws them as HTML layers with a CSS approximation of the edits.
- **Filmstrip.** Thumbnails draw the same fills (`ThumbRemovedFills`).
- **Not shown:** grid tiles and the duplicates strip, which do not pass the `removals` prop.
- **Before / After.** Before shows the original. After shows removals, except in "Only edits". Object removals count as retouching for that split.

#### Caching and failure

- Fills are cached in memory by photo file, aspect ratio and exact shape. At over 60 entries the whole cache is cleared. Baked photos are cleared at over 12. After a reload everything is recomputed.
- While a fill is being made again, the last baked version of the photo is shown if there is one, else a heavy blur inside the patch.
- If the model fails, Remove still succeeds and **a blur stays in place of the fill**. The failure is cached, so it is not retried until the cache clears or the page reloads.
- If the worker crashes, all waiting fills fail and the next request starts a new worker.
- If object selection fails, the chip disappears and the tool stays armed.

### Undo and redo

There are three separate mechanisms:

| Mechanism | Covers |
|---|---|
| **Draft history** | Each stroke or pick in the draft, up to 50 steps, including Cancel. Gone after Remove or on leaving |
| **Toast Undo** | Remove, delete, untick and resets, for 5 s |
| **Album history** (`⌘Z`) | Auto-remove *ticks*, Sync / Paste of patches, and Retouching sliders |

Applying, saving or deleting a manual patch is **not** an album history step. `⌘Z` afterwards undoes whatever came before it, which may be an unrelated edit or navigation step. While any draft history exists, `⌘Z` never reaches the album, even when the draft has nothing left to undo. There is no per-stroke undo while editing an applied area.

[mask-history.ts](src/components/aftershoot/loupe/mask-history.ts) records Masking operations only; it ignores removals.

### Copying to other photos

Select several photos in the filmstrip, then use **Sync N photos** in the footer; or copy and paste with `⌘C` / `⌘V`. The modal itself is covered in the modals section. Its two relevant checkboxes are in the "Object Removal" group:

| Checkbox | What it copies | When it takes effect |
|---|---|---|
| **Smart Object** | The ticked types only | On each target, **only when it is opened with the Object Removal panel showing**. It then scans and removes that photo's own (mock) objects |
| **Manual Patch** | The source's finished manual patches, at the same relative position, replacing the target's own | Straight away. Each target is filled from its own pixels when shown |

- The modal pre-ticks these when the source photo has something for them (`removalLeavesOf`).
- If the source has no manual patches but a target does, syncing Manual Patch clears the target's.
- Smart removals on the target are never touched by Manual Patch.
- The whole Sync is one undo step. The history stores only a snapshot number (`patch:Manual/state`), and `PatchSyncWatcher`, mounted in [index.tsx](src/routes/index.tsx), swaps the actual patches in and out on undo, redo and reset.
- Patches added on a target after the Sync are lost if that Sync is undone.

### Album-wide smart removal (built, not connected)

[album-removal.ts](src/components/aftershoot/loupe/album-removal.ts) holds complete logic with **no UI and no importer**. The intended flow:

1. **Find in all images** (`findInAlbum`): scans every entry in `CULL_IMAGES` in turn (25 ms each, mock detector), reporting done / total. Stopping discards that run's findings.
2. **Results**: counts per type, all found types ticked, each can be toggled. Nothing found shows "No distractions found".
3. **Remove from all** (`removeFromAlbum`): fills photo by photo with progress, then toasts "Removed N objects from N images".
4. **Stop** during removal takes back everything that run removed and forgets all scans.

To finish it, mount a panel that uses `useAlbumRemoval`, `toggleAlbumPick`, `stopAlbum` and `closeAlbum`. Today the only multi-photo route is Sync.

### What persists

| Data | Where | Survives reload |
|---|---|---|
| Applied removals, manual and smart | `localStorage` `rawux.masks.v1` (same record as masks) | Yes |
| Mock scan results | `localStorage` `rawux.removalScan.v1` | Yes |
| Brush size, pins, overlay on/off and opacity | `localStorage` `rawux.maskUi.v1`, under `removal` | Yes |
| Chosen version | `localStorage` `rawux.retouchVersion.v1` | Yes |
| Object Brush / Box masks | IndexedDB `rawux-ai-masks`, keys `obj:…` | Yes |
| Draft, draft undo, unsaved edits | Memory | No |
| Fills and baked photos | Memory | No, recomputed |
| Auto-remove ticks, Retouching sliders, presets, all undo steps | Album history, memory | No |
| Subject chips, face frames | Component state | No, lost on closing the panel |

After a reload the ticks are gone, but a type still shows ticked if it has smart removals on that photo (`smartRemovedTypes`).

### Real or mocked

| Feature | Status |
|---|---|
| Brush, Object Brush, Object Box selection | Real |
| Removing and filling an area | Real (MI-GAN) |
| Copying manual patches | Real |
| Finding distractions | **Mock**: invented positions |
| All Retouching sliders, chips, face frames, presets, Amount | **UI only** |
| Album-wide removal | Logic only, no UI |
| Grid AI Retouching panel, and its Smart Object Removal checklist with counts | **Mock** |

#### Grid AI Retouching panel

[AIRetouchingPanel.tsx](src/components/aftershoot/panels/AIRetouchingPanel.tsx) shows Presets, Subject Sync and "Smart Object Removal" with six types and fixed counts (Exit Signs 30, Fire Alarms 80, Fire Extinguishers 3, Sockets 40, Thermostats 8, Garbage Cans 3). Its checkboxes are local state and are **not linked** to Loupe's Object Removal, which has four types. The faces in Subject Sync are real detected people, but clicking them does nothing.

It ignores the `onRunRetouch` prop it is given, so the panel has no way to start AI Retouch. The only other caller that opens the "Retouch Settings" modal is `ImagePanel`, which is not mounted, so **that modal is currently unreachable**. The same applies to [RetouchInfoPanel.tsx](src/components/aftershoot/panels/RetouchInfoPanel.tsx), shown only by `ResultsTabs` inside `ImagePanel`; its presets and distraction counts are mock.

#### Code not in use

Checked by searching `src`:

- `RemovalRow`, `RemovalMenu`, `RemovalThumb`, `DistractionChip` in `RemovalParts.tsx`. With them went the UI to rename or hide a removal.
- `PrimaryButton` and `SecondaryButton` in `PatchPanel.tsx`.
- `changeBoundsOf` and `maskActions.removalPicks` in `mask-store.ts`. The scan preview therefore never appears.
- The Lasso: drawing code exists in `MaskLayer`, but no button starts it.
- `BrushToolbar`: Object Removal uses only its `BrushSliderRow`, not the floating toolbar.
- `public/patch/graphic.png`: an old banner image.
- All of `album-removal.ts`.

[object-removal-discussion.md](docs/object-removal-discussion.md) is a useful decision log but partly out of date: it mentions a Lasso tool, a floating toolbar, an Editing section in the panel, right-click Delete and WebGPU. None of these apply now.

### Step-by-step flows

**Remove something by hand**
1. Press `⇧J`, or click the eraser icon.
2. Pick a version.
3. Click Object Box and drag around the object (or Brush, and paint over it).
4. Check the red overlay. In Version 2, refine with Add or Subtract on the bar. In Version 1, hold `⌥` to brush area away, or pick another tile to add.
5. Click Remove, or press `Enter`. The area is filled and a blue pin appears.

**Fix a removal**
1. Click its pin.
2. Choose Add ▾ or Subtract ▾, then a tool, and draw.
3. Click ✓ to refill, or ↺ to drop the changes.

**Bring an object back**: click its pin, then the bin. For everything, use "Reset manual patches" or "Reset auto removals".

**Auto-remove distractions**: tick a type, wait for "Finding", then the objects are removed and get pins. Untick to restore them.

**Apply the same patch to several photos**
1. Finish the patch on one photo.
2. `⌘`- or `⇧`-click other photos in the filmstrip.
3. Click "Sync N photos", check Manual Patch is ticked under Object Removal, and click Sync.

**Adjust Retouching sliders**: press `⇧F` and drag. The value, history step and "Retouched" tag update; the photo does not.

### Gotchas / incomplete

**Not finished**
1. Retouching sliders, chips, face frames and presets have no visual effect.
2. Distraction detection is random per photo.
3. Album-wide removal has no UI.
4. AI Retouch cannot be started from the grid.
5. The four Loupe distraction types do not match the six in the grid panel.

**Behaviour that may surprise**

6. `⌘Z` after Remove undoes an earlier, unrelated step, not the removal.
7. The footer's **Reset** and **Reset All** do not delete removals. With only manual patches on a photo, Reset is disabled. After Sync, Reset puts the target's pre-Sync patches back. After an auto removal, Reset clears the ticks but the objects stay removed and the boxes still look ticked. Use the section resets instead.
8. Undoing a tick with `⌘Z` has the same effect: the tick is reverted, the removal is not.
9. A photo with only manual patches gets no "Retouched" tag and does not match the "Distraction Removed" filter, because both read the album history. Ticking a type and then unticking it leaves both on, because zeros stay stored.
10. Deleting a smart removal from its pin leaves the type ticked with the object back in the photo. Untick and tick again to remove it again.
11. After a reload, a photo's ticks are gone although its smart removals remain. Syncing "Smart Object" from it then copies nothing, even though the modal pre-ticks it.
12. A tool picked from Subtract ▾ → Brush shows the hint "Brush · Add" although it subtracts. The cursor's − is correct.
13. A freshly picked brush ignores a first stroke made with `⌥` held, as there is nothing yet to erase.
14. Pressing `Delete` on a one-part draft clears it and then opens the last removal's edit bar, if there is one.
15. While editing a removal, `Delete` right after drawing removes just the part you drew. Pressed again, it deletes the whole removal (with the "Deleted" toast and Undo).
16. Pins can be hidden with `H`, and that is remembered. There is no on-screen control to bring them back, and without pins removals cannot be opened.
17. Object boxes smaller than 1% of the photo in either direction are ignored silently.

**Technical risks, from reading the code (not reproduced)**

18. *Object patches after a reload.* The fill cache key does not include whether the stored object mask has finished decoding. If a fill is requested in that gap, the mask is empty and an unfilled crop could be cached, making the object reappear until the next reload. Worth testing.
19. *Object patches in the filmstrip after a reload.* Stored object masks load only for the photo open in Loupe, so other thumbnails can show the original until opened.
20. *Switching photo mid-task.* `commitObjectRect` does not check the photo is still the same, so a selection finishing after a switch would land in the new photo's draft. Similarly, switching during "Saving changes…" can leave the old photo's removal looking edited.
21. *Storage.* `obj:` masks are written to IndexedDB on every object pick, including cancelled ones, and nothing in these files deletes them.

## Survey / Compare view

Source: [SurveyView.tsx](src/components/aftershoot/survey/SurveyView.tsx). Mounted by `Workspace` in [index.tsx](src/routes/index.tsx) when `viewMode === "survey"`.

### Purpose

Compare a set of photos side by side, all visible at once, and pick a winner. It is a culling view: it only exists on the CULL tab, after a cull has completed. It starts with the selected image's whole duplicate set, and you can add other photos.

### How you get in and out

| In | Condition / code |
| --- | --- |
| Survey button (two-column icon, tooltip "Survey mode") in the view bar | Rendered only when `cullComplete && tab === "cull"` (`ViewBar` in [Toolbar.tsx](src/components/aftershoot/Toolbar.tsx)) |
| `N` (rebindable, map id `surveyMode`) | CULL tab, not already in Survey, cull complete |
| Right-click a photo > "Open in Survey Mode" | Shown on Culling, hidden inside Survey, greyed out until cull is complete |
| Pinch out past Fit in Loupe | CULL tab, cull complete (`onPullToSurvey` in [LoupeImage.tsx](src/components/aftershoot/loupe/LoupeImage.tsx)) |
| Link with `view=survey` | Only if the album opens on Cull, otherwise the normal starting view is used |

| Out | Result |
| --- | --- |
| `G` or the Grid button | Grid, with the current image selected |
| `L`, `Enter`, double-click a photo, right-click > "Open in Loupe View", or the Loupe button | Loupe on that photo |
| Switching to Edit & Retouch | Falls back to Grid (`changeTab`) |

`Esc` does **not** leave Survey. It only unwinds preview, then face zoom, then zoom.

Changes of view to or from Survey are deliberately not kept in album Undo history (`isSurveyNav` in [album-history.ts](src/components/aftershoot/history/album-history.ts)).

### Layout

Left to right: main column, optional 344px right panel, icon rail. The main column stacks the 40px view/filter bar, the photo grid (fills the remaining height), the album filmstrip, and the 40px bottom bar.

Constants used by the grid:

| Constant | Value | Meaning |
| --- | --- | --- |
| `AR` | 1.5 | Every photo frame is 3:2. Portrait photos are letterboxed inside it (`object-contain`) |
| `GAP` | 2px | Between cells |
| `UNDER_H` | 32px | Name and rating row below each photo |
| `CELL_PAD` | 12px | Subtracted per axis for border and padding |
| `CELL_CHROME_H` | 46px | 32 + 2 + 12, subtracted from each cell's height |
| `MAX_ZOOM` / `CLICK_ZOOM` | 400% / 200% | Zoom cap / click-to-zoom level |
| `TOAST_MS` | 6000 | Life of the "Removed" toast |

#### Layout algorithm (`layout`)

1. `shown = min(photosInView, members.length)`, at least 1.
2. Try each column count from `ceil(shown / 2)` to `shown`, so there are never more than two rows on screen.
3. For each, work out the largest 3:2 image that fits a cell after the chrome is removed.
4. Score = image area x `(shown / (cols x rows)) ^ 0.7`. The exponent penalises layouts with empty cells.
5. Highest score wins; a later candidate must beat the best by more than 1.

Row height is the visible area divided by the rows on screen. A set longer than "photos in view" continues in further rows of the same height and scrolls vertically (thin scrollbar, `#4a4a4a`). The active photo is scrolled into view whenever it changes.

Worked example, running the same formula for a 1040 x 690px area:

| Photos shown | Columns x rows | Image size |
| --- | --- | --- |
| 1 | 1 x 1 | 966 x 644 |
| 2 | 2 x 1 | 507 x 338 |
| 3 or 4 | 2 x 2 | 447 x 298 |
| 5 or 6 | 3 x 2 | 333 x 222 |
| 7 or 8 | 4 x 2 | 246 x 164 |

### The photo cell (`SurveyPane`)

| Part | Detail |
| --- | --- |
| Border | 2px. Active `#f2f2f2`; inactive transparent, `#3a3a3a` on hover |
| Canvas | `#1b1b1b`, fills the cell and clips the zoomed photo |
| Flag badge | Top left, 20px black/60 square with filled flag, only when flagged |
| Face score badge | Top left (moves right if flagged), only while zoomed to a key face: open eye `#4cc38a` or closed eye `#e2c044`, plus an 8px focus dot |
| Hide button | Top right, 24px, appears on hover, only when more than one photo is compared. Tooltip "Hide from view" with `⌘ Click` |
| File name | Bottom left, 12px, `#d0d0d0` active / `#9a9a9a` otherwise. **This is the drag handle** for reordering |
| Rating chip | Bottom right, five stars. Click a star to rate; click the current top star to clear. Pill colour follows the rating |
| Flag button | Bottom right, tooltip "Flag" / "Unflag" with `D` |

Cursors: pointer on an inactive photo, zoom-in on the active one, grab / grabbing when zoomed.

States: dragging = 40% opacity; drop target = 6% white background; no frames are drawn until the container has been measured. There is no empty state, because the set can never drop below one photo.

### Bottom bar in Survey

| Control | Behaviour |
| --- | --- |
| Eye icon + "2 / 5 Photos" | Position of the active photo in the comparison set / size of the set |
| Photos in view (centre) | Grid icon (more), 88px slider, square icon (fewer). 1 to 8, default 4. Left means more and smaller photos. Tooltips "More photos in view" and "Fewer photos in view" |
| Cycle through duplicates (circular arrows) | On by default. On: `,` and `.` move inside the set. Off: they jump to the previous / next image's set. Tooltip "Cycle through duplicates: on/off" |
| Sync zoom (link icon) | On by default. Tooltip "Sync zoom: on/off" |
| Fit | Fits the active photo (all photos when synced) |
| Percentage menu | Presets 6 to 1600, Fit, and "Persist zoom". See the gotchas |
| Before / After | Flips its own icon only. **No effect on the photos in Survey** |

### Right panel and rail

The rail is `LoupeRail` with the `cull` tools: AI Culling (scissors), Spray Can, Keyboard shortcuts. The panel opens by default on Key Faces. Clicking the scissors toggles the panel. Spray Can only changes its own highlight. Keyboard opens the Keyboard Shortcuts modal on "Duplicates & Faces". `/` does not toggle this panel (it is only wired for Grid and Loupe).

Key Faces ([KeyFacesGrid.tsx](src/components/aftershoot/panels/KeyFacesGrid.tsx)) shows face crops for the current image, a face-size slider (Survey starts at 76 in a 56 to 150 range; maps to 5 columns down to 1), a "Key face scores" toggle (on by default) and a menu with "Show Scores on Image". Loading shows two shimmer tiles; no faces shows "No Faces Found".

### Zoom, pan and face alignment

Each photo's view is `{ zoom, x, y }`. Zoom is a percentage **of Fit** (100 = fit), not of natural pixels as in Loupe. Pan is stored as a fraction of the frame, so the same view works at any cell size. `clampView` limits pan to `(scale - 1) / 2` per axis so the frame always stays covered; 100% or less always returns to exact Fit.

- **Synced:** one shared view drives every photo.
- **Unsynced:** each photo keeps its own view. Turning sync off copies the shared view to each; turning it on adopts the active photo's view for all.
- **Easing:** 120ms ease-out, used only for jumps of 20 percentage points or more. Drags and pinches track 1:1 (`useZoomJumpTransition`).
- **Moving to another image** always resets zoom, pan and face. "Persist zoom" is not consulted here.

Face alignment: clicking a face (in the panel, or its box on a photo) calls `applyFace`, which centres the face and zooms so its larger side fills 65% of the frame, limited to 150 to 1600% (`faceZoomPercent` in [faces.ts](src/components/aftershoot/faces.ts)); an unmeasured face uses 300%. With sync on, every photo gets the **active** photo's face position. With sync off, each photo is centred on its own face with the same index. Clicking the same face again returns to Fit.

Face scores: focus is green at sharpness 180 or more, yellow from 70, red below. Eyes count as open from an eye-contrast value of 0.2. Detection is real, with placeholder faces before a scan finishes. All duplicates of an image share the same faces, because sample duplicates are the same picture.

### Mouse and trackpad

| Gesture | Result |
| --- | --- |
| Click an inactive photo | Makes it active |
| Click the active photo | Zoom to 200% at that point; click again to fit |
| Drag the active photo while zoomed | Pan (movement over 3px suppresses the click) |
| Pinch / ctrl + wheel | Zoom at the pointer and make that photo active |
| Wheel or two-finger scroll | Pans if that photo is zoomed, otherwise scrolls the grid |
| Click a face box | Zoom every photo to that face (toggle) |
| Double-click | Open in Loupe |
| `⌘` / ctrl-click | Remove from the comparison |
| Drag the file name onto another photo | Reorder; it is inserted before the drop target |
| Right-click | Photo menu, acting on that photo only |
| Filmstrip click | Replace the comparison with that image's set |
| Filmstrip `⇧`-click | Add or remove that image's first photo (removal here shows no toast) |

Images in the comparison have a soft white 50% outline in the filmstrip. When duplicates are unstacked (Cull Filters off), clicking a duplicate's tile loads its set with that duplicate active.

### Keyboard (hard-coded in `keyRef`, not rebindable)

| Key | Action |
| --- | --- |
| `Tab` / `⇧Tab` | Next / previous photo in the set, wrapping |
| `.` / `,` | Same, or next / previous image's set when Cycle is off |
| `→` / `←` | Next / previous image's set, skipping images hidden by filters |
| `⇧→` / `⇧←` | Add the image after / before the furthest one in the set (ignores filters) |
| `⌥→` / `⌥←` | Next / previous key face |
| `+` `=` / `-` `_` | Zoom the active photo by 1.25x / divided by 1.25 |
| `A` | Select: 5 stars on the active photo |
| `S` | Swap: moves the 5 stars from the first other 5-star photo to the active one, which gives its old rating in return (0 if it was also 5). With no other 5-star photo, same as `A` |
| `D` | Flag (see the gotcha: appears to cancel itself) |
| `X` | Clear the rating and remove from the comparison, with Undo. On the last photo it only clears the rating |
| `0` | Remove from the comparison; the global handler sets rating 0 |
| `1` to `5` | Rate (global handler) |
| `Space` | Open / close the large preview |
| `Enter` | Open in Loupe |
| `Esc` | Close preview, else leave face zoom, else fit |
| `⌘Z` | While the "Removed" toast is up, undoes that removal instead of album Undo |

Ignored while typing in an input or textarea, while an import or One Click dialog is open, or while an element with `role="dialog"` exists.

### Preview (`SurveyPeek`)

`Space` covers the grid area with the active photo. Background `#161616`; a 30px header reads "Preview" and the file name, with a close button. Click, drag and pinch work as in a cell, and it shares that photo's view. Moving to another photo or set with the keyboard closes it.

### Removal toast

Bottom centre, "Removed DSC03014.ARW" and an "Undo ⌘Z" button, for 6 seconds. Undo restores the position, makes the photo active, and restores the old rating if `X` cleared it.

### State and persistence

| State | Where | Lifetime |
| --- | --- | --- |
| Members, order, zoom, sync, cycle, photos in view, face size, panel | `SurveyView` React state | Lost when leaving Survey |
| Ratings | Album history store, one Undo step per change | Album session |
| Flags | `flagged` in `Workspace`, shared with every view | Album session, not undoable |
| Active photo | `selectedGridTile` + `dupState` in `Workspace` | Album session, and in the URL |
| Filmstrip height | Module variable in [AlbumFilmstrip.tsx](src/components/aftershoot/loupe/AlbumFilmstrip.tsx) (80 to 260, default 108) | Until reload |

Nothing in Survey is written to `localStorage`, except that "Persist zoom" in its zoom menu writes `rawux.zoomPrefs.v2` (which only affects Loupe).

### User flows

**Pick the best of a burst**
1. On CULL, select a stacked photo and press `N`. Its duplicates appear.
2. Press `⌥→` to zoom all of them to the first face, and compare eyes and focus badges.
3. Press `Esc` to fit, `Tab` to the best one, `A` to give it 5 stars.
4. Press `→` for the next image's set.

**Narrow down**
1. Press `X` on a weak photo. It loses its rating and disappears; the rest get bigger.
2. Changed your mind: `⌘Z` within 6 seconds.

**Compare different scenes**
1. In Survey, `⇧`-click photos in the filmstrip, or press `⇧→`.
2. Drag file names to reorder. Press the link icon to zoom each separately.

### Gotchas / incomplete

- **`D` looks broken in Survey.** Survey's own handler toggles the flag, then the app-wide `D` shortcut (`menu.flag`) toggles it again, because the first handler does not stop the event. By reading the code the net result is no change. The flag button works. Not confirmed in a browser.
- **`0` may clear the wrong photo.** Survey removes the active photo and moves to the next before the global handler applies rating 0, so the zero may land on the next photo. Needs a browser check.
- **Survey keys are not blocked by the Keyboard Shortcuts modal.** That modal has no `role="dialog"`, so keys such as `S` or `X` also act on the photos behind it, even while recording a key.
- Face zoom can reach 1600%, but `+`, pinch and the menu are capped at 400%. Pressing `+` from a deeper face zoom zooms **out** to 400%.
- Zoom menu presets below 100 all mean Fit; 800 and 1600 give 400.
- Photos show the original image. Edits, crops and retouching are not rendered here.
- "Same face" means same index. When comparing different images, face 2 may be a different person.
- Survey key bindings ignore anything changed in the Keyboard Shortcuts modal.
- Props `cullFiltersVisible`, `zoom` and `onZoomChange` are effectively unused (the thumbnail slider is hidden).

## Export and share links

### Export button and menu

Source: [ExportMenu.tsx](src/components/aftershoot/ExportMenu.tsx). `ExportButton` is mounted once, in `AppBar` ([Toolbar.tsx](src/components/aftershoot/Toolbar.tsx)), so it is available in every tab and view of an open album.

**No file is ever exported.** Every action ends in a toast, "Exporting 1 photo to X" or "Exporting N photos to X", shown for 2.6 seconds.

The button is 28px high, `#303030` (hover and open `#383838`), share icon plus "Export". The menu is 248px wide, `#242424` with a `#474747` border, aligned to the button's right edge.

| Item | Result |
| --- | --- |
| Nudge banner (optional) | See below |
| "N Photos Selected" | Label only. The count is the grid selection size, always at least 1 |
| Export to Folder… | Opens the Export modal |
| Previous Settings | Toast "Exporting … to Previous Settings". Nothing is remembered or reused |
| Final | Toast with "Final JPEG" |
| OPEN IN > Lightroom Classic, Photoshop | Toast |
| OPEN IN > Other Apps > Lightroom, Capture One, Adobe Bridge | Toast |

#### Nudge banner

| Kind | Title | Body | Link | Used? |
| --- | --- | --- | --- | --- |
| `edit` | "You haven't edited these photos yet" | "Try AI Editing to bring out the best before exporting." | Try Editing | Yes: on CULL until AI Editing has completed |
| `retouch` | "Found Retouching Opportunities" | "Try Retouching for a polished finish before exporting." | Try Retouching | Never passed in by the app |

"Try Editing" switches to Edit & Retouch and opens the AI Editing panel. In Loupe, only the grid's panel choice changes. The X hides that kind of banner until the button is remounted (leaving the album).

#### Also reached from the right-click menu

"Export Image" or "Export N photos" has the same targets under the heading "Export to". "Export to Folder…" calls `openExportFolder(count)`, which fires the window event `aftershoot:export-folder`; the mounted `ExportButton` listens and opens the modal.

### Export to Folder modal (`ExportFolderModal`)

560px wide, up to 90% of the window height, `#1f1f1f`, 60% black backdrop. Title and button both read "Export 1 Photo" or "Export N Photos". Close with X, `Esc`, or a click on the backdrop. The body scrolls; labels sit in a 156px column.

| Field | Default | Options / behaviour |
| --- | --- | --- |
| Export Location | Same Folder as Original | Desktop, Pictures, Choose Folder… (a plain option, no file picker) |
| File Organization: Put in Subfolder | Off | On: text field, "Untitled" |
| Divide by Rating | Off | On: AI Cull Groups (default), Star Rating, Color Label. Info tooltip: "Puts photos in folders by their cull group, star rating or color label." |
| File Naming | Original Filename | Custom Name; Sequence - Custom Name; Custom Name - Sequence; Date - Original Filename |
| Name / start number | "Untitled" / "01" | Shown when the scheme uses them |
| Example line | Hidden for Original Filename | For example "Example: 01-Untitled.jpg". Date example is fixed: `2026-12-16-DSC03000` |
| Image Type | JPEG | TIFF, PNG, DNG, PSD. Changes the example's extension |
| Quality (JPEG only) | Percentage, 100% | 0 to 100 slider marked LOW and BEST, or "Limit File Size", default 100 MB |
| Color Space | sRGB IEC61966-2.1 | Adobe RGB (1998), Display P3, ProPhoto RGB |
| Image Sizing | Full Size | Width & Height (1000 x 1000), Long Edge or Short Edge (2048); units Pixels, Inches, cm |
| Resolution | 72, Pixels per inch | Pixels per cm |
| Watermarking | No Watermark | Logo – Bottom Right, Text – Copyright, Edit Watermarks… (no editor) |
| Train Profile: Improve my profile | On | Checkbox only |

Inputs have no validation. Settings reset to defaults every time the modal opens, and the chosen settings are discarded on export: the toast always says "to Folder".

### Share links

Sources: [share-link.ts](src/components/aftershoot/share-link.ts) for the format, `AftershootScreen` and `Workspace` in [index.tsx](src/routes/index.tsx) for use.

There is no "copy link" button. The address bar follows your place in the album; people copy it from there. Links hold a **place only**, never edits, ratings, filters or selections.

Example: `/?album=seaside-wedding&tab=edit&view=loupe&tool=masking&photo=15`

| Parameter | Values | Notes |
| --- | --- | --- |
| `album` | Name in lowercase with dashes (`albumSlug`) | Required. Without it everything else is dropped and Home opens |
| `tab` | `cull`, `edit` | If missing: `edit` when a tool is given, else `cull` |
| `view` | `grid`, `loupe`, `survey` | |
| `tool` | `editing`, `crop`, `masking`, `retouching`, `background`, `object-removal`, `history` | Written on Edit & Retouch only. Grid can only show `editing` and `retouching` |
| `photo` | 1-based image position | Too large: clamped to the last image |
| `duplicate` | 2 or more | Position in the duplicate set; clamped |

`parseShareLink` is the route's `validateSearch`, so unknown or malformed values are dropped silently.

**Linkable albums:** the three bundled ones: `seaside-wedding`, `hong-kong-new-zealand`, `sample-album`. Albums created in the session and tethered albums write no parameters, because they exist only in that browser session. An unknown album name lands on Home and the URL is cleared.

#### Opening a link

1. The link is read once on first render. A blank `#1a1a1a` screen shows while it resolves, so Home does not flash.
2. The album is matched by slug and opened on Cull, Edit or Retouch.
3. `Workspace` takes its starting view, photo, duplicate and Loupe tool from the link, and Grid scrolls the photo into view.
4. From then on the URL is rewritten, using history **replace**, 150ms after each change.

#### User flows

**Export:** select photos, press Export, choose "Export to Folder…", set options, press "Export N Photos". The modal closes and a toast appears.

**Share a spot:** open a bundled album, go to the photo and tool, copy the address bar. The recipient opens the same album, tab, view, tool and photo with a fresh demo session.

### Gotchas / incomplete

- The browser Back button does not step through views, because URL changes replace the entry.
- The recipient does not see the sender's ratings or edits.
- A link with `view=survey` and `tab=edit` ignores the view.
- A link can carry a photo that the default Cull Filters hide; the app then moves the selection to the first photo shown, so the link may open on a different photo.
- The Export modal has no `role="dialog"` and is not part of the app's "modal open" check. Keys such as arrows, `1` to `5` and `D` still act on the album behind it, except while typing in a field.
- `⇧⌘E` is listed as Export in the shortcuts modal but does nothing.

## Modals

All files are in [src/components/aftershoot/modals](src/components/aftershoot/modals).

### Where each modal stands

| Modal | Opened by | Reachable? | Does it do anything real? |
| --- | --- | --- | --- |
| Cull settings | "Start AI Cull" in the AI Culling panel, or Restart after a cull | Yes | Mode matters; every other setting is ignored |
| Edit settings (Start Editing, Explore, Instant, Edit Settings) | "Explore Profiles" or "Create or Browse AI Profiles" in the AI Editing panel | Yes | Starts the run; every choice made in it is ignored |
| Retouch settings | Nothing | **No.** `AIRetouchingPanel` ignores its `onRunRetouch` prop | Would run a fake retouch |
| Sync and Copy Settings | `⌘C`, Sync, or the gear beside Sync in Loupe | Yes | **Yes**, really copies values |
| Tether setup | First tethered album of the session | Yes | No, cosmetic |

`onAction("retouch")` also exists in [ImagePanel.tsx](src/components/aftershoot/panels/ImagePanel.tsx), but that component is not mounted anywhere. As a result the AI Retouching status never becomes "complete".

#### What "Start" does (`startAction` in [index.tsx](src/routes/index.tsx))

1. The modal closes and the action's status becomes `running`.
2. After 1400ms (`ACTION_RUN_DURATION_MS`) it becomes `complete`. No AI runs.
3. For Edit, the AI Profile chosen **in the grid's Edit Preferences panel** (default "My Style 3") is recorded on every photo as one Undo step, if that name is a known profile.
4. The app switches to the matching tab, opens that panel, and stays in the current view.

#### Shared behaviour

| Behaviour | Cull, Edit, Retouch | Sync | Tether |
| --- | --- | --- | --- |
| Backdrop click closes | Yes, except Explore (full screen) | Yes | Yes |
| X closes | Yes | Yes | Yes |
| `Esc` closes | **No** (only closes an open dropdown) | Yes | **No** |
| Choices kept after closing | No | Only on Save, Sync or Copy | Until the album closes |

### Modal shell

[SettingsModal.tsx](src/components/aftershoot/modals/SettingsModal.tsx) is a reusable frame, not the app's Settings. 60% black backdrop, 440px wide by default, at most 85% of the window height, `#1c1c1c`, 1px white/10 border. Title 13px semibold, X on the right, scrolling body, optional footer with a top border. `PrimaryButton` is 28px high, `#3b5bff`, hover `#4866ff`. Used by Edit Settings and Retouch Settings. The Cull steps have their own near-identical `StepModal` with a back arrow.

### Cull settings

[CullSettingsModal.tsx](src/components/aftershoot/modals/CullSettingsModal.tsx). Three screens held in `step`.

#### 1. Choose a mode (640px)

| Card | Heading | Button |
| --- | --- | --- |
| AI ASSISTED CULL | "You Make Selections With AI Assistance" / "Aftershoot identifies Key Faces and groups duplicates, while you make the selections yourself." | "Start AI Assisted Cull" (grey) |
| AI AUTOMATED CULL, green "Recommended" tag | "AI Selects Your Best Shots" / "Aftershoot filters blurs, closed eyes, and duplicates, then rates images so you can review and select them faster." | "Start AI Automated Cull" (blue) |

The buttons go to step 2; they do not start the cull. "Save Preferences" is a checkbox with no effect. Previews are drawn shapes, not photos.

#### 2a. AI Assisted Cull Preferences (440px)

| Control | Default | Notes |
| --- | --- | --- |
| Cull profile dropdown | Portrait & Headshots | Also Wedding & Engagement, Sports & Action, Landscape, Event |
| Duplicate Photo Groups slider | 50 | SMALL below 33, STANDARD 33 to 66, LARGE above 66 (the active word turns white) |
| Start Cull | | Starts in assisted mode |

#### 2b. AI Automated Cull Settings (440px)

| Control | Default | Notes |
| --- | --- | --- |
| Cull profile dropdown | Wedding & Engagement | Same list |
| "5★ Amount of Selected Photos" slider | 50 | FEW / STANDARD / MORE, same thresholds |
| Customise (collapsible) | Open | "Stars & Colors" with an "Update ›" button that does nothing |
| Overwrite image ratings XMP | Off | No effect |
| Start Culling | | Starts in automated mode |

The back arrow returns to step 1 and discards step 2's choices.

The mode is the one real result: automated makes the Cull Filters section available in the panel; assisted hides it. Note that ratings appear after **either** mode, because the rating base only checks that the cull is complete.

### Edit settings flow

[EditSettingsModal.tsx](src/components/aftershoot/modals/EditSettingsModal.tsx) controls four steps: `choose`, `explore`, `instant`, `settings`.

#### 1. Start Editing (820px)

| Card | Button | Result |
| --- | --- | --- |
| Browse Pre-built Profiles (Recommended) | Explore | Explore styles |
| Professional AI profile: "Upload at least 2,500 of your own edited images from Lightroom or Capture One…" | Create | **Just closes the modal** |
| Instant AI Profile: "Upload your favorite Lightroom preset to create an AI Profile in just a couple of minutes…" | Create | Instant profile steps |

#### 2. Explore Pre-built AI Styles

[ExploreStylesModal.tsx](src/components/aftershoot/modals/ExploreStylesModal.tsx). Full screen, `#0e0e0e`. Back arrow left, X right, 360px styles panel on the right, ten placeholder thumbnails along the bottom.

- **Nothing chosen:** "Original image" beside a placeholder reading "Compare AI Styles" / "Choose up to 3 AI Styles from the panel on the right, to compare against your original photo."
- **One to three chosen:** a two-column grid of the original plus each style, in click order. Hover a style for an X to remove it.
- **Right panel:** "Compare up to 3 Styles", "N of 3 selected", collapsible RECOMMENDED (6) and CREATORS (4) groups of two-column cards.
- **Card states:** selected has a 2px blue ring and tick; at three chosen, the others fade to 40% and are disabled. A crown marks premium; "Adjusted" marks a customised style. Badge RAW or JPEG.
- **Action under a preview:** "Download" (or "Select & Customize" for the adjusted style). Both simply continue to Edit Settings with that name; nothing downloads.

All previews are colour gradients. Bottom thumbnails only move their own highlight. The bottom thumbnails and the styles are not linked to the album.

#### 3. Instant AI Profile

[InstantProfileModal.tsx](src/components/aftershoot/modals/InstantProfileModal.tsx).

| Step | Content | Continue |
| --- | --- | --- |
| Upload a Lightroom Preset (560px) | "Select from my presets" dropdown (9 mock presets); "Drag and Drop or browse files (.xmp)", which has **no handlers**; "Use Aftershoot Preset" | Choosing any preset |
| Upload Complete (520px) | Green tick and the preset's name; trash icon goes back | Next |
| Name your Instant AI Profile (540px) | Name field, focused, default "My Style 1"; "Based on …"; Profile Type RAW or JPEG (default JPEG) | Next, disabled while the name is blank |
| Exposure, Contrast, White Balance Adjustments (1 to 3 of 3, 760px) | Placeholder preview, "Outdoor Portrait", "This is not the final edit"; a nine-stop slider starting on the third stop | Next, Next, Finish |

The slider does not change the preview, and its position carries over from one adjustment to the next. Finish opens Edit Settings with the new name filled in.

#### 4. Edit Settings

[EditSettingsForm.tsx](src/components/aftershoot/modals/EditSettingsForm.tsx), 440px.

| Control | Default | Options |
| --- | --- | --- |
| "‹ Back to styles" | | Returns to Explore, or restarts the Instant steps from the beginning |
| AI Profile (LrC and JPEG badges) | The name you came with, else Lemon Zest | Lemon Zest, Bold Punch, Soft Pastel, True Tone, Cinematic. Your chosen name shows even if it is not in the list |
| AI Straighten | On | |
| AI Crop | On | When on, shows the next two rows |
| CROP STYLE | Loose | Loose, Aggressive |
| CROP RATIO | Default | Default, 3:4, 5:7, 8.5:11, 2:3 / 4:6, 4:5 / 8:10 |
| AI Masking | Off | |
| Start AI Edit | | Runs, see "What Start does" |

`onStart` takes no arguments, so none of these values leave the form.

### Retouch settings (not reachable)

[RetouchSettingsModal.tsx](src/components/aftershoot/modals/RetouchSettingsModal.tsx), 440px, button "Start AI Retouch".

- **Subject Sync:** rows of subject filter → preset, starting with one empty row. Subjects: Subject Filter, People, Pets, Landscape, Product. Presets: Natural Retouch, Soft Glow, Bold Contrast, Matte Film. X removes a row; dashed "+ Add subject" adds one.
- **Smart Object Removal** (orange BETA tag): three-column cards with mock counts: Exit Signs 30, Fire Alarms 80, Fire Extinguishers 3, Electricity Sockets 40, Thermostats 8, Garbage Cans 0 (disabled, 50% opacity). Selected cards get a blue border.

### Sync and Copy Settings

[SyncSettingsModal.tsx](src/components/aftershoot/modals/SyncSettingsModal.tsx). The most functional modal: it decides which edit values Sync and Paste carry between photos.

#### Three ways in

| Opened by | Subtitle | Main button | Checkbox |
| --- | --- | --- | --- |
| `⌘C` / Ctrl+C, any view, when "ask on copy" is on | "Select the settings to copy from {name}." | Copy | "Show every time when copying" (on) |
| Sync in the Loupe panel footer, with other photos selected | "Select the settings to sync from {name} to N photos." | Sync | "Show every time when syncing" (on) |
| Gear beside Sync ("Sync settings") | None | Save | "Show every time when copying" |

Sync and Copy are disabled with nothing ticked; Save is not. With the box unticked, the next Sync or Copy runs at once with the last saved ticks.

#### Layouts

A prototype-only pill above the modal switches the layout. It always opens on **By tool**.

| Layout | Width | Content |
| --- | --- | --- |
| Single list | 1000px | "Select All", then Editing and Retouching side by side, with counts |
| Separate tabs | 860px | Editing / Retouching tabs with counts, "Select all editing settings", four columns |
| By tool | 860px | Collapsible rows, all closed at first, with "N of M" |

By-tool rows: EDITS (30 settings), MASKS (1), CROP & STRAIGHTEN (1), RETOUCHING (30), BACKGROUND (4), OBJECT REMOVAL (2). 68 settings in total. Checkboxes have on, off and mixed states; toggling a group turns everything on unless it is already all on.

The Retouching row shows a mock notice: "Elderly edits won't apply. No selected photo has an elderly subject." It is hard-coded, not calculated from the album.

#### Presets (footer, "Select")

| Preset | Contents |
| --- | --- |
| All | All 68 |
| Modified | See below. **Always selected when the modal opens** |
| Default | All except Crop & Straighten Angle and Masking (66). Rewritten by "Update defaults" |
| None | Nothing |
| Your presets | "Create preset" turns the menu into a name field with a Create button. Hover a preset to delete it |

After changing ticks, the name shows "(edited)" and "Update defaults" appears. Pressing it saves the current ticks as Default immediately, even if the modal is then closed. New or deleted presets are kept only if you finish with Save, Sync or Copy.

`Esc` closes the menu first, then the name field, then the modal.

#### How "Modified" is computed

It is mostly **mocked**. The base list `MODIFIED_LEAVES` is fixed at 20 settings, whatever was changed on the photo:

- Edits (8): Temperature, Tint, Exposure, Contrast, Highlights, Shadows, Clarity, Vibrance.
- Retouching (12): Acne, Blemish, all Face Wrinkles, all Dodge & Burn, all Face Enhance.

Only Object Removal is real: `removalLeavesOf` ([patch-sync.ts](src/components/aftershoot/loupe/patch-sync.ts)) adds "Smart Object" if the photo has any automatic removal, and "Manual Patch" if it has finished manual patches.

So if you change only Whites, Whites is **not** ticked by default and will not be copied unless you tick it.

#### What is really copied

Each tick maps to stored history keys through `MATCH`. `syncEffects` ([edit-state.ts](src/components/aftershoot/history/edit-state.ts)) then makes each target equal to the source for every matching key. A value the source leaves at default is **reset** on the target. Ratings and flags are never touched.

| Tick | Carries |
| --- | --- |
| Color Profile, White Balance, Light, Presence | The matching sliders. The WB Profile dropdown travels with either Temperature or Tint |
| Point Curve | The whole Curves section |
| HSL Hue, Saturation, Luminance | That mixer tab, plus the mixer's ALL tab with any of the three |
| Color Grading, Sharpening, Noise Reduction, Calibration | Whole matching section |
| Crop & Straighten Angle | Every crop value |
| Masking | Every stored `mask:` value. See the gotcha |
| Retouching sliders | The panel's equivalents, for example Face Enhance > Smoothen is Face Skin > Smoothen |
| Background | Backdrop, fill and position, flips and rotation, AI Shadows |
| Smart Object | Object Removal's automatic ticks |
| Manual Patch | Copies the finished manual patches and refills them from each target's own pixels |

**Ticks that carry nothing**, because the prototype has no such control: Parametric Curve, Vignette, Grain, both Lens Corrections, Eleven Lines, Even, Contour, Even Face Tone, Double Chin, all Neck Enhance, Dark Circles, Eye Cleanup, Radius, Baby Skin, Cloth Dewrinkle, Cloth Lint.

**Values that no tick carries**, even with All: the applied AI Profile, the applied Preset and its amount, and the Retouching preset choice.

#### Results

| Action | Targets | Toast |
| --- | --- | --- |
| Copy | None yet; stored with its settings | "Edit settings copied" |
| Paste `⌘V` | Grid: the selection. Loupe: the selection if it has several photos, else the current one. Never the source | "Edit settings pasted to N photos" |
| Paste button (replaces Sync after a copy, with one photo selected) | Current photo | Same, or "Settings already match on N photos" |
| Sync | The other selected filmstrip photos | "Synced to N photos", or "Settings already match on N photos" |

Each is one Undo step. Paste uses the source photo's **current** values with the ticks chosen at copy time. `⌘C` is left to the browser when text is selected.

#### State

`current` (settings) and `copied` live in module variables, so they survive changing album but are lost on reload. First-run defaults: all 68 on, ask on both.

### Tether setup

[TetherSetupModal.tsx](src/components/aftershoot/modals/TetherSetupModal.tsx). Opens over the album the first time Tethered Shooting starts in a session (`startTethered` in [useCullStore.ts](src/features/import/store/useCullStore.ts)); there is no way to reopen it before a reload. 448px, 16px corner radius.

| Control | Default | Notes |
| --- | --- | --- |
| Camera | "Canon EOS R6 Mark II" with a green dot | Fixed text |
| Destination Folder | Empty, placeholder "~/Pictures/Client Preview" | Type, or use the folder icon. That opens the browser's folder picker where supported and shows `~/Pictures/{name}`; otherwise nothing happens |
| File Naming | Prefix + Sequence | Date + Sequence, Camera + Sequence, Sequence only |
| Prefix | Empty, placeholder "Smith" | Only for Prefix + Sequence. `/ \ : * ? " < > \|` are stripped |
| Example | "Ex: Smith-001.CR3" | Updates live |
| Save to SD Card | On | Switch only |
| Start Shooting | | Closes the modal, exactly like X |

No value is used afterwards. Captured files are always named `IMG_0001.CR3` or `.JPG`.

### User flows

**Run an automated cull:** in a new album open AI Culling, press Start AI Cull, choose Automated, press Start Culling. The card spins for 1.4 seconds, then filters, faces and duplicates appear.

**Browse a style and edit:** on Edit & Retouch, press Explore Profiles, Explore, tick up to three styles, press Download under one, press Start AI Edit. All photos are marked with the profile from the side panel, not the one just chosen.

**Copy edits to several photos:** select the source, press `⌘C`, check the ticks (choose "All" if unsure), press Copy. Select the targets, press `⌘V`. `⌘Z` reverts all of them together.

**Sync from Loupe:** open the source, `⌘`-click others in the filmstrip, press "Sync N photos", choose ticks, press Sync.

### Gotchas / incomplete

- The profile, crop and masking choices in the Edit flow have no effect on the result.
- Saved sync ticks are not shown when the modal reopens; it always starts on Modified.
- **Masking sync is incomplete.** It copies a snapshot number that belongs to the source photo. By reading `useMaskHistory`, the mask shapes are not rebuilt on the target, though the value is stored and marks it as edited. Not confirmed in a browser.
- `⌘C` copies from the image's **first** photo, even when a different duplicate is active and unstacked.
- `⌘V` says "pasted" even if nothing changed.
- While Sync settings is open from the Loupe footer, arrows, `0` to `5`, `⌘Z` and speed-edit keys still act on the album behind it. When opened by `⌘C`, the album's main handler is paused.
- The right-click menu has no Copy or Paste items, although its API has `copyEdits` and `pasteEdits`.
- Only Sync has `role="dialog"`. None of the modals trap focus.

## Shortcuts, key bindings, speed edit and settings

All files are in [src/components/aftershoot/shortcuts](src/components/aftershoot/shortcuts).

| File | Role |
| --- | --- |
| [shortcutMap.ts](src/components/aftershoot/shortcuts/shortcutMap.ts) | The list shown in the modal, defaults, conflict rules, saving |
| [shortcutRegistry.ts](src/components/aftershoot/shortcuts/shortcutRegistry.ts) | Live registry of shortcuts that actually run (`useShortcuts`) |
| [useKeyDispatcher.ts](src/components/aftershoot/shortcuts/useKeyDispatcher.ts) | Decides shortcut or slider for each key press |
| [useSpeedEdit.ts](src/components/aftershoot/shortcuts/useSpeedEdit.ts), [QuickEditHud.tsx](src/components/aftershoot/shortcuts/QuickEditHud.tsx) | Hold-key slider editing and its overlay |
| [useKeyBindings.ts](src/components/aftershoot/shortcuts/useKeyBindings.ts) | Speed-edit keys and saving |
| [KeyBindingsPanel.tsx](src/components/aftershoot/shortcuts/KeyBindingsPanel.tsx), [ShortcutMapSection.tsx](src/components/aftershoot/shortcuts/ShortcutMapSection.tsx) | The Keyboard Shortcuts modal |
| [SettingsDialog.tsx](src/components/aftershoot/shortcuts/SettingsDialog.tsx) | App Settings |
| [sliderRegistry.ts](src/components/aftershoot/shortcuts/sliderRegistry.ts), [edit-settings.ts](src/components/aftershoot/shortcuts/edit-settings.ts) | Slider names for the modal only. Their values are not the app's edits |

**The key fact:** the modal's list and the working shortcuts are separate. Of 96 listed rows, 58 can be rebound, but only **10** of those rebindings change what the app does. The rest are hard-coded or not built.

### Keyboard Shortcuts modal

#### Opening and closing

Open it with the Keyboard icon at the bottom of the right rail (Grid, Loupe or Survey). It opens on the relevant section:

| From | Section |
| --- | --- |
| CULL tab | Duplicates & Faces |
| Edit & Retouch, or Tether | Edit & Retouch |
| Loupe with Crop or Masking open | Crop & Masking |
| Settings > Shortcuts | Rate & Label. Settings reopens afterwards |

Close with X or a click on the backdrop. **`Esc` does not close it**, although a code comment says so.

#### Layout

960 x 680px (at most 94% wide, 88% high), `#1c1c1c`, border `#303030`, 8px radius, Geist, 60% black backdrop.

- **Header:** "Keyboard Shortcuts" and X.
- **Left, 200px:** search box, then groups GENERAL (Rate & Label, Navigate & Select, Canvas, Others), CULLING (Duplicates & Faces), EDITING (Speed Edit Keys, Edit & Retouch, Crop & Masking). The active section has a light left bar and `#2a2a2a` fill. An amber "!" marks a section containing a shortcut that lost its key.
- **Right:** two columns of rows under headings. Rebindable keys are outlined buttons, fixed keys are solid `#333333` keycaps. Star rows show stars, colour rows a dot, pinch an icon.
- **Banner** above the footer for reassignments, amber.
- **Footer:** status text on the left, "Revert to default" on the right (disabled when already at default or while searching).

#### Search

Placeholder "Search shortcuts". One character finds that exact key; longer text matches names or an exact combination such as `⌘d`. Results replace the right side: "Results for “…”", or "No shortcuts match." `Esc` clears the search while the field is focused.

#### Changing a key (`KeyCell`)

1. Click the key. It turns amber and listens; the old key stays visible.
2. Press the new key. It is saved at once and the footer says "Key change saved" for 3 seconds.
3. `Esc` or a click elsewhere cancels. `⌫` or Delete clears the key, shown as a dashed "—". In shortcut rows, `⌫` with a modifier is recorded as a key.

| Input | Shortcut rows | Speed Edit rows |
| --- | --- | --- |
| Accepted | Any supported key, alone or with modifiers | One letter or number |
| Modifiers | Recorded in the order ⌃ ⌥ ⇧ ⌘ | "Speed Edit Keys can't use modifiers. Pick one letter or number." |
| Tab, Enter | "Tab can’t be assigned." | "Only Number and Letter keys can be assigned!" |
| ⌘Space, ⌃Space, ⌘Tab, ⇧⌘3, ⇧⌘4, ⇧⌘5 | "… is used by your system and can’t be assigned." | Modifier message |
| Other unknown keys | "This key can’t be assigned." | Number and letter message |

Those errors show in red under the row for 4 seconds. A clash with a fixed key shows a small red popover for 2.8 seconds: "⌘Z is used by Undo (Others), which is fixed. Pick another key."

#### Conflicts

Each row has a scope: global, grid, loupe, survey, edit or retouch. Two keys clash if either is global or both have the same scope (`scopesOverlap`).

| New key is held by | Result |
| --- | --- |
| A fixed shortcut in an overlapping scope | Blocked |
| Another rebindable shortcut in an overlapping scope | Taken. Banner: "{key} is used by {name} ({section}) and will be reassigned." The other row goes blank with an amber "!" |
| A Speed Edit slider | Shared: "Tap runs {shortcut}, hold adjusts {slider}." |
| (Setting a slider) another slider | Taken from the other slider, which is marked |
| (Setting a slider) a shortcut | Shared. "R also runs Crop. Tap it for Crop, hold it to quick-edit Exposure." |

If the row that lost its key is off screen, the banner has a button, "Set a key for {name}", that jumps to it, and stays for 8 seconds instead of 3.2. The "!" stays until the row has a key again; it survives closing the modal but not a reload.

The default set has no clashes between shortcuts.

#### Undo and revert

`⌘Z` / `⇧⌘Z` step through key changes made since the modal opened, with a message such as "Crop was reverted to R". "Revert to default" affects the current section only. If a default is now used elsewhere, the default wins and the other row is marked.

#### Built but never shown

- The "Your keyboard shortcuts were reset" / "We've updated keyboard shortcuts" banner and "Changed from {key}" chips: nothing calls `setResetFlags`.
- The mode pill with "Change": `onChangeShortcutMode` is never passed.
- Section `rule` texts such as "Only in this view": defined but not rendered.
- `discardChanges`, `resetIds`, `clearAll`, `writeShortcutMapKeys`, `clearShortcutMapKeys`, `allShortcuts`, `isKeyReservedByShortcut`: no callers.

### Default shortcuts

Status key:

- **Rebindable:** works, and changing the key works.
- **Fixed in code:** works on the default key; if the modal offers a different key, it has no effect.
- **Toast:** only shows a message.
- **Not built:** listed only.
- **Fixed row:** shown as read-only, and works.

#### General: Rate & Label

| Action | Key | Status |
| --- | --- | --- |
| Assign 1 to 5 Stars | `1` to `5` | Fixed in code. Grid rates the whole selection |
| Clear star rating | `0` | Fixed in code |
| Red, Yellow, Green, Blue, Purple label | `6` `7` `8` `9` `-` | Not built. `-` zooms out in Survey |
| Clear color label | `=` | Not built. `=` zooms in in Survey |
| Mark as Selected | `A` | Fixed in code, Survey only (5 stars) |
| Reject and remove all ratings | `X` | Fixed in code, Survey only. In Crop, `X` turns the crop |
| Flag the image | `D` | Fixed in code. See the Survey gotcha |

#### General: Navigate & Select

| Action | Key | Status |
| --- | --- | --- |
| Next / previous image (set in Survey) | `→` `←` | Fixed row |
| Move up / down | `↑` `↓` | Fixed row in Grid. In culling Loupe, cycles the stack if the duplicates strip is open and its Cycle is on |
| Page up / down (Grid) | `⌥↑` `⌥↓` | Fixed row |
| Grid view | `G` | Rebindable |
| Loupe view | `L` | Rebindable |
| Survey mode | `N` | Rebindable. CULL tab, after a cull |
| Show/Hide the right drawer | `/` | Rebindable. Grid and Loupe |
| Go back to the previous screen | `Esc` | Fixed row, Loupe to Grid only |
| Go to Crop / Masking | `R` / `M` | Rebindable. Works from any tab and view. Pressing again returns to the sliders |
| Subject tab (Retouch) | `⇧F` | Rebindable |
| Background tab | `⇧B` | Rebindable, but in Masking the default `⇧B` starts a brush mask |
| Patch tab | `⇧J` | Rebindable |
| Select next / previous image(s) | `⇧→` `⇧←` | Fixed row, Grid and Survey. Grid also takes `⇧↑` `⇧↓` |
| Select none | `⌘D` | Rebindable |
| Select all | `⌘A` | Fixed row, Grid and Loupe |
| Add or remove one / select a range | `⌘` Click / `⇧` Click | Fixed row |

#### General: Canvas and Others

| Action | Key | Status |
| --- | --- | --- |
| Zoom In/Out | `Space` | Fixed in code. Loupe: Fit or last zoom. Survey: preview. Grid: nothing |
| Fullscreen | `F` | Toast "Open in Fullscreen" |
| Zoom with trackpad | Pinch | Fixed row, Loupe and Survey |
| Open image info | `I` | Not built (use the ⓘ button) |
| Rotate left / right | `⌘[` `⌘]` | Toast "Rotated 1 photo left". No rotation |
| Export | `⇧⌘E` | Not built |
| Contact Support | `F1` | Not built |
| New project | `⌘N` | Not built |
| Preferences | `⌘,` | Not built |
| Delete the current image | `⌫` | Toast "Delete 1 photo". Nothing is deleted. In Masking and Object Removal it really deletes the selected mask or area |
| Undo / Redo | `⌘Z` / `⇧⌘Z` | Fixed row |
| Minimise, Close, Hide, Quit | `⌘M` `⌘W` `⌘H` `⌘Q` | No app code; the browser or system handles them |

#### Culling: Duplicates & Faces

| Action | Key | Status |
| --- | --- | --- |
| Next / previous duplicate set | `'` `;` | Fixed in code, culling Loupe. Moves one image; does not skip filtered photos |
| Next / previous in set | `.` `,` | Fixed in code, culling Loupe and Survey |
| Swap the image | `S` | Fixed in code, Survey only |
| Reject all in a set | `Z` | Not built |
| Delete whole set | `⇧⌫` | Not built |
| Remove from view (Survey) | `⌘` Click | Fixed row |
| Show/hide key face scores | `Q` | Not built (use the panel button) |
| Next / previous face | `⌥→` `⌥←` | Fixed row, Loupe and Survey |
| Toggle Spray Can mode | `⌘K` | Not built |

#### Editing: Edit & Retouch

| Action | Key | Status |
| --- | --- | --- |
| Cycle through sliders | `Tab` `⇧Tab` | Fixed row ([slider-focus.ts](src/components/aftershoot/loupe/slider-focus.ts)) |
| Slider up / down by 1 or 5 | `↑` `↓`, with `⇧` for 5 | Fixed row, on the hovered or Tab-focused slider |
| Let go of the slider | `Esc` | Fixed row |
| Before / After | `\` | Fixed in code, Grid and Loupe |
| Before vs Only edits / Only retouch | `⇧\` `⌥\` | Fixed row, Loupe, only if the photo has both kinds |
| Show History | `H` | Not built. In Masking and Object Removal `H` hides the pins |
| Reset all sliders | `⇧⌘R` | Not built |
| Copy / Paste edit settings | `⌘C` `⌘V` | Fixed row, any tab |
| Clipping warning | `J` | Not built |
| Show edited photo | `⇧M` | Not built. In Masking `⇧M` starts a linear gradient |
| Save | `⌘S` | Not built |
| Create preset / Sync preset | `⇧⌘N` `⇧⌘S` | Not built |

#### Editing: Crop & Masking

| Action | Key | Status |
| --- | --- | --- |
| Reverse aspect ratio | `⇧X` | Fixed in code. Plain `X` also works |
| Apply crop | `Enter` | Fixed row; returns to the sliders |
| Show/Hide Overlay | `O` | Fixed in code. Crop: cycles the guide. Masking: overlay on or off |
| Enable/Disable Brush | `K` | Not built |
| Add Brush Mask | `B` | Plain `B` not built; `⇧B` works in Masking |
| Brush size | `[` `]` | Fixed in code, 1.15x per press |
| Brush softness | `⇧[` `⇧]` | Not built |
| Switch brush / eraser | hold `⌥` | Fixed row |
| Pan the image | `⇧` | Not built with `⇧`; hold `Space` instead |

#### Working shortcuts missing from the modal

| Key | Action |
| --- | --- |
| `E` | Loupe: Manual Editing panel; again to toggle it |
| `Y` | Add to or remove from Highlights |
| `⌘'` | Clone (toast only), Edit & Retouch |
| `⇧O` | Masking: next overlay style |
| `⇧R` / `⇧S` | Masking: radial gradient / subject mask |

The 10 rebindable actions are `gridView`, `loupeView`, `surveyMode`, `drawer`, `selectNone`, `crop`, `masking`, `subjectTab`, `backgroundTab` and `patchTab`.

### Speed edit

#### What it does

On Edit & Retouch, in Grid or Loupe, hold a key to adjust one slider without touching the panel. It affects the **current photo only**, not the selection. It is off on CULL and Tether, and while the Cull, Edit, Retouch, Shortcuts, Settings, import or One Click dialogs are open.

| While holding | Effect |
| --- | --- |
| Wheel or trackpad, either axis | Up or right increases. 300px of scroll covers the full range |
| `↑` / `↓` | One step; `⇧` for five |
| `Space` | Back to the default |
| Release | Saves the change as one Undo step, if it changed |

One step is 1% of the slider's travel: 2 units on a -100 to +100 slider and 100K on Temperature (0 to 10000).

#### Default keys

| Slider | Key | | Slider | Key |
| --- | --- | --- | --- | --- |
| Temperature | `Q` | | Blacks | `I` |
| Tint | `W` | | Texture | `O` |
| Exposure | `E` | | Clarity | `P` |
| Contrast | `R` | | Dehaze | `A` |
| Highlights | `T` | | Vibrance | `S` |
| Shadows | `Y` | | Saturation | `D` |
| Whites | `U` | | | |

Only these 13 sliders can have keys. By default `E` (Loupe), `R`, `Y` and `D` are shared with working shortcuts.

#### On-screen slider (`SpeedEditHud`)

312px wide, near-black, blurred. It appears near the bottom of the photo **after the first adjustment**, not on key down: 150ms in and out. It is the same row as in the Edit panel, whose own row is highlighted at the same time. In Loupe the photo previews live. In Grid the thumbnail updates after release.

#### Modes

| Mode | Shared key behaviour | Available? |
| --- | --- | --- |
| Delayed Hold (`hold`) | Tap runs the shortcut on release. Held for 300ms, it becomes the slider | **The one in use** |
| Double-Press (`speedToggle`) | Press is the slider; a second press within 350ms of release is the shortcut | Only by setting `editor.shortcutMode.v1` by hand |
| Hold Modifier (`modifier`) | Plain key is the slider, modifier + key the shortcut (default ⌥) | Half built: the modal shows the picker, but `useSpeedEdit` never passes the modifier on |

A key used only by a slider starts at once, with no delay.

### Dispatcher rules (`useKeyDispatcher`)

Checked in this order on each key press:

1. **Typing guard:** ignored if an input, textarea or editable element has focus. Range sliders built as inputs count too.
2. **`⌘`, `Ctrl` or `⌥` held:** look in the registry and run. Never speed edit. `⌘` and `Ctrl` are treated as the same key.
3. **Tab and Escape:** ignored here; other code handles them.
4. **Repeat, or another key while a slider is held:** swallowed.
5. **`⇧` or a named key** such as an arrow: registry only. Exception: `⇧` with a speed-edit key still starts speed edit.
6. **Key is both slider and shortcut:** decided by the mode.
7. **Slider only:** start speed edit. **Shortcut only:** run it.

Losing window focus or opening one of the blocking modals ends a hold and saves it.

#### Precedence between handlers

There is not one central handler. In practice:

1. Capture-phase listeners first: Survey, slider focus, speed-edit arrows and wheel, Masking and Object Removal, face stepping, key recording.
2. Then the dispatcher and the album handler (`keyHandler` in [index.tsx](src/routes/index.tsx)): copy, paste, Undo, arrows, `0` to `5`. The album handler stops while a slider key is held.

App-wide shortcuts also stop when a dialog, alert or menu is open. If two shortcuts register the same combination, the last one wins and the console shows a warning.

### App Settings

[SettingsDialog.tsx](src/components/aftershoot/shortcuts/SettingsDialog.tsx) is mounted, but **cannot be opened**: its gear in `AppBar` is commented out and `⌘,` is not built. To restore it, uncomment that block in [Toolbar.tsx](src/components/aftershoot/Toolbar.tsx).

1100 x 720px. Left menu: Color Labels, Import & Export, Language, Miscellaneous, then Advanced. The first four show "Not part of this prototype." Advanced lists "Prototype flags". A "Shortcuts" link opens the shortcuts modal. A pill above the window, "Shortcuts in Settings:", previews three positions for that link: Footer link (default), Menu item, Footer button. `Esc` does not close it.

The same flags are available from the ⋮ button at the top right ([FlagsMenu.tsx](src/components/aftershoot/FlagsMenu.tsx)). There is one, off by default: "Browse panels for AI Profiles & Presets".

### What is saved in the browser

| `localStorage` key | Content |
| --- | --- |
| `imageAdjusterStudio.shortcutMapKeys` | Shortcut keys. Rows added later get their defaults |
| `editor.keyBindings.v4` | Speed-edit keys |
| `editor.shortcutMode.v1` | Mode. Read, but no screen writes it |
| `editor.shortcutModifier.v1` | Modifier for Hold Modifier |
| `editor.flags.v1` | Prototype flags |

### User flows

**Rebind Crop:** press the Keyboard icon, open Navigate & Select, click `R` beside "Go to Crop", press `C`. Close. `C` now opens Crop from anywhere.

**Quick exposure change:** on Edit & Retouch in Loupe, hold `E` (it is shared, so wait 300ms), scroll or press `↑`, release. Press `⌘Z` to undo the whole change.

**Recover a lost key:** after taking a key, press "Set a key for …" in the banner, or find the amber "!", click "—" and press a new key.

### Gotchas / incomplete

- **Most rebinding is cosmetic.** For example, moving Flag to `B` saves and displays, but `D` still flags and `B` does nothing.
- **Number keys and sliders conflict.** If a slider is given `1`, the modal promises tap for stars and hold for the slider, but ratings are not in the registry. The slider starts at once and the rating is skipped.
- **Shifted punctuation cannot work as a new key.** Recording stores `⇧/`, but the press arrives as `?`, so a rebindable action never matches. The backslash key is the only one handled.
- The Speed Edit header says "← → ↑ ↓" and "Scroll / drag". In code `←` `→` and dragging do nothing.
- `O` in Crop does two things: it cycles the guide and starts Texture speed edit. In Loupe, `X` and `O` in Crop are separate listeners outside the registry.
- With the pointer over a slider row, holding a speed key and pressing `↑` may also move the hovered slider, because both listeners receive the event. Not confirmed in a browser.
- Loupe-only shortcuts (`E`, `Space`, `\`, `.`, `,`, `'`, `;`) have no check for open modals, so they still act behind the shortcuts modal when no key is being recorded.
- Speed edit stays active behind the Export and Sync modals.
- The Command and Control symbols are always Mac style, on every platform.
- Comments describing "three modes chosen on the entry screen", an "update dialog" and "Discard Changes" refer to an earlier prototype.

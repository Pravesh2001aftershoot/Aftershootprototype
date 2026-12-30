# PRD — Aftershoot RawUX prototype (responsive web)

> Living document. Update it in the same change as any behaviour change (see [CLAUDE.md](CLAUDE.md), Rule 1).
> Behaviour not covered here follows [handover.md](handover.md).

## 1. Summary

A clickable, fully responsive web prototype of Aftershoot's RawUX photo workflow: **import photos → AI cull → AI and manual edit → retouch → compare → export**. It recreates the screens and flows of the RawUX desktop prototype (see the handover) on React + MUI, with a token-based design system and Storybook.

**Goals**

1. Reproduce the RawUX screens and flows closely enough for design reviews and user testing.
2. Run on phones, tablets and desktop. The original was desktop-only.
3. Build every pixel from one MUI-based design system with three token layers (L0 primitives, L1 semantic, L1 component), documented in Storybook.
4. Be easy to host on Vercel or AWS Amplify. Static SPA with no backend.

**Non-goals**

- Real file access, real AI, real export, accounts or persistence across reloads.
- The original's WebGL pipeline and in-browser ONNX models (masks, inpainting, face detection). Here edits are previewed with CSS filters, and faces and AI results are deterministic mock data.

## 2. Users and core jobs

| User | Job |
|---|---|
| Professional photographer (wedding, portrait, event) | Import a shoot, let AI cull it, review the picks, apply an AI edit, fine-tune, then export |
| Product and design team | Walk the flows, try layouts and copy, and share the prototype link |

## 3. What is real and what is staged

| Real (computes a result) | Staged (looks right, does nothing underneath) |
|---|---|
| Navigation between every screen, import session state, selection, naming rules, album creation | Files, cards, disks, copy progress and ejecting are simulated |
| Ratings, colour labels, flags, highlights, filters with counts, multi-select, undo and redo | AI Cull: a 1.4 s run, then deterministic verdicts and ratings |
| Edit sliders (White Balance, Light, Presence) change the photo through CSS filters. Crop ratio and straighten | AI Edit stores the profile name on every photo. Pixels change only through manual sliders |
| Copy and paste of edit settings, Sync, Reset, Before/After | Masking, retouching, background and object removal store values. They do not render a pixel effect |
| Survey layout, zoom and compare actions | Export, clone, rotate, delete, reveal and fullscreen end in a toast |
| | Faces and people are generated per picture |

Nothing persists across a reload, except the chosen theme (see 5.15).

## 4. Screen map

```
Home
├─ album card ──────────────► Album workspace
├─ New Album ──► (Finder | memory cards) ──► Copy screen ──► Create Album ──► Album workspace
└─ New Album ─► Tethered Shooting ─────────► Tethered album (Loupe, Tethering tool)

Album workspace
├─ CULL tab ─────────── Grid | Loupe | Survey
├─ EDIT & RETOUCH tab ─ Grid | Loupe
└─ TETHER tab ───────── Loupe only (tethered albums; replaces CULL)
```

Overlays that can open over any screen: New Album, Finder, Create Album, One Click Workflow, and the toast.

## 5. Screens and behaviour

### 5.1 Home

- **Header:** logo, `FOUNDERS` badge, nav (Home active, AI Profiles, Marketplace), right icons (chat with a green dot, tutorials, settings, **theme toggle**, upgrade, more) and avatar. Below `md` the nav collapses into a menu. The nav and icons are decorative.
- **Toolbar:** grid view (active); list view, sort, search and deleted albums are disabled at 50%; **New Album** is primary. During an ingest, New Album shows the toast "Wait for the ingest to finish first".
- **Album grid:** `auto-fill minmax(240px, 1fr)` with 20px gaps; two columns on phones. A card has a cover (photo-count badge top left, hover outline), its name, and an action:

| Album state | Button | Opens |
|---|---|---|
| Bundled or imported | Cull Now + caret | Album on CULL |
| Tethered | Edit Now + caret | Album on TETHER / Edit & Retouch |
| Unfinished import | Continue | Copy screen, restored |
| Being ingested | `done / total`, spinner, scrim | – |

Bundled albums: **Seaside Wedding (144)**, **Hong Kong & New Zealand (140)**, **Sample Album (232)**. New albums are placed first.

### 5.2 New Album dialog

Extra-wide (`xl`, 1028px), deep surface, full-screen on phones.

- **Album name:** an underlined field, focused on open, placeholder "Enter Album Name", 80-character limit. Enter or blur turns it into text with a pencil. If left empty the name is "Untitled Album". When adding to an existing album the name is read-only.
- **Import area:** "RAW / JPEG / TIFF — Import your albums to cull, edit, and retouch with AI". Opens the Finder in mixed mode, and photos are used in place.
- **Memory card row:** opens the ingest menu at the pointer: Select all · 3 of 3; Nikon D7200 (100), Canon 720D (50), Sony A7 IV (67); Import N cards · M photos; Choose Folder…; Choose Files….
- **Tethered Shooting:** opens a tethered album immediately. The first time in a session, the Tether setup dialog opens too.
- **Edit Lr / C1 Catalog:** shown but not built.

### 5.3 Finder dialog (mock macOS picker)

Medium (`md`, 672px) × 420px. A sidebar lists Favorites and Locations, and the main list has Name and Kind columns. Modes: **mixed** (from the import area), **one folder**, **files**, **add folder**, **add files**. The Import button label follows the selection ("Import 2 Files", "Import Folder", "Import 5 Items", "Import this Folder"). What a pick leads to:

| Pick | Result |
|---|---|
| Mixed, photos only | Straight to Create Album (or straight into the album when adding) |
| Mixed, any folder | In-place copy screen |
| Choose Folder / Files | Copy screen in copy mode |
| Add Folder / Files | Joins the current session. Duplicate sources are refused with a toast |

### 5.4 Copy screen

Columns: Source (300px) | Photo area | Destination (344px, copy mode only). A footer runs along the bottom. Below `md`, Source and Destination open as drawers from the toolbar.

| | Copy mode | In-place mode |
|---|---|---|
| Started by | Memory cards, Choose Folder, Choose Files | Import area with at least one folder |
| Destination panel | Shown | Hidden |
| List view | Available (default) | Grid only |
| Primary button | Ingest & Create Album | Create Album |

- **Source cards:** a folder tree with checkboxes and counts. The ⋮ menu has Show in Finder, Remove and Include subfolders. An ingested card shows a green seal and Eject. **Add Source** offers CANON 720D, SANDISK, Add Folder and Add Files.
- **Toolbar:** a select-all checkbox, with a menu for All, None, Invert and Images Locked in Camera. Also List/Grid, a file-type filter (at least one type must stay on), Sort (capture time or file name, both directions), Group By (none, source or date) and the selected / total count.
- **Photo area:** grouped cards with collapsible headers and group checkboxes, as list rows (32px) or 3:2 tiles. Clicking toggles a photo; Shift-click toggles a range. Empty states: No Photos to Show, Everything Is Ingested, No Sources.
- **Destination:** working directory, organize, subfolder, backup, and rename (pattern, start number and text) with a live example such as "Ex: 001_Mara-Wedding.NEF". After the first ingest this becomes a Last Used Settings summary with **Change**. A blue banner reads "Using multiple memory cards?".
- **Footer:** share checkbox, hint text, **Ingest & Add Source** and the primary button. During an ingest it shows "Ingesting 40 of 217 photos", an estimate, a progress bar and Cancel, and dims the rest of the screen.
- **Leaving with Home:** the import becomes a **Continue** card. If nothing was selected it is discarded. When adding to an album, the photos are added immediately.

### 5.5 Create Album dialog

Small (`sm`, 512px). The genre is required; there are ten genres, each with an icon. The mode is required: **Cull**, **Edit**, **Retouch** or **One Click** (One Click has a gradient label). Auto Flag switches (Rated, Locked) are shown but not wired. **Create Album** stays disabled until a genre and mode are chosen. It then adds the album, opens it in the chosen section and shows "Album created". One Click opens CULL with the One Click Workflow dialog on top.

### 5.6 One Click Workflow dialog

Four steps, each with a pencil (toast) and a switch: Culling (Auto Target • Standard), Editing (Tropical Sorbet • AI Crop • AI Straighten • AI Mask), Retouching (Subject Sync), and Export (Export to Folder). There is also a Genre select. **Start Now** is disabled when every step is off. It shows the toast "One Click started".

### 5.7 Album workspace: shell

```
AppBar 40px: Home | album name | Add      CULL / EDIT & RETOUCH      Export | chat | ⋮
┌───────────────────────────────────────────┬──────────────┬──────┐
│ ViewBar 40px: Grid Loupe Survey | filters │              │      │
│ View content (Grid / Loupe / Survey)      │ Side panel   │ Rail │
│ Bottom bar 40px                           │ 344px        │ 52px │
└───────────────────────────────────────────┴──────────────┴──────┘
```

- **Responsive:** below `md` the side panel becomes a bottom sheet, and on `xs`/`sm` the rail becomes a bottom bar. The AppBar compacts to icon buttons, and the filter bar scrolls sideways.
- **Tabs:** switching tab resets the rail to that tab's panel, opens the panel and swaps filter sets. Leaving CULL from Survey goes to Grid.
- **Theme toggle:** a sun/moon icon button before the Prototype flags button (see 5.15).
- **Prototype flags (⋮):** "Browse panels for AI Profiles & Presets".
- **Export menu:** "N Photos Selected", Export to Folder… (opens the full export form), Previous Settings, Final, Galleries, and Open In (Lightroom Classic, Photoshop, Other Apps). **Galleries** shows the toast "Exporting N photos to Galleries". On CULL, before AI Edit has run, it shows the nudge "You haven't edited these photos yet" with **Try Editing**. Once AI Culling or AI Editing has completed, and the nudge is not showing, a Gallery card sits at the top of the menu instead: a photo mosaic preview (cover photo with the album name, two smaller photos, "+N" for the rest), "We've created a Gallery for you", "N photos ready to share." and an **Explore Gallery** hyperlink with an arrow-out icon (no header icon, no dismiss). The Gallery holds the selected photos when more than one is selected, otherwise every photo rated 3★ or higher; with no such photos the card is hidden. For now Explore Gallery is a static CTA: it closes the menu and shows the toast "Galleries are coming soon" (no Gallery screen exists yet; it will redirect there later). The nudge and the Gallery card never show together; the nudge wins.

### 5.8 Filters

There are two filter sets, CULL and EDIT. CULL opens with Highlights + Selected ticked.

- Options inside one filter are OR; different filters are AND.
- **Your picks** (Picked, Ratings, Tags) and **AI Cull Filters** exclude each other: ticking one side clears the other.
- Cull Filters are ignored until a cull has run.
- **Stacking:** on CULL, after a cull, with at least one Cull Filter ticked, duplicates collapse into one tile per image. Otherwise every photo has its own tile.
- **Filters:** Picked, Rejected (= not flagged), Ratings (Unrated–5★), Tags (Green 5, Blue 4, Yellow 3, Red 2, Purple 1, None 0; the same value as stars), People (At least One / Everyone), Cull Filters (AI Selections: Highlights, Selected; For Review: Maybe, Blurred, Closed Eyes), Image Status (Unmodified, Edited, Retouched, Distraction Removed) and More (file type, orientation, duplicates, faces, camera).
- Menu counts answer "how many tiles if I ticked only this option, keeping my other filters".

### 5.9 Grid

- **Tiles:** a 3:2 frame with the photo fitted inside. The header shows the name plus either a stack count (CULL, after a cull) or Edited / Retouched tags (EDIT). The footer shows the highlight star, the rating chip and the flag.
- **Columns from tile size:** below 17 → 5, 17–49 → 4, 50–83 → 3, above 83 → 2. Phones always show 2 columns.
- **Mouse:** click selects; ⌘/Ctrl-click toggles; ⇧-click selects a range; double-click opens Loupe; right-click opens the photo menu.
- **Bottom bar:** "3 / 144 Images · 31 in album · 5 selected", the tile-size slider and Before/After (EDIT only).
- **Photo menu:** Export ▸, Change Stars ▸, Change Colors ▸, Flag, Highlights, Open in Loupe / Survey, Fullscreen, Rotate, Reveal in Finder, Set as Album Cover, Edit Capture Time, Report AI Issues, Clone (EDIT), Delete. Everything below Open in Survey ends in a toast.

### 5.10 Side panels (Grid)

- **AI Culling:**
  - Before a run: an "AI Cull" card with **Start AI Cull**, which opens Cull settings.
  - After a run: **Cull Filters** (Automated mode only), **Key Faces** for the current photo (eye and focus badges, size slider, scores switch) and **Duplicates** (shown only while stacked; sort by rating, three layouts, flag toggle).
- **AI Editing:**
  - Preferences: AI Profile, Color Profile, AI Cropping (style and ratio), AI Straightening, AI Masking, Mask Feathering, and **Edit N Photos**.
  - Afterwards: a summary plus **Quick Edits**. Here the −5/−1/+1/+5 buttons really change the selected photos.
- **AI Retouching:** retouch preset, Subject Sync (people), and Smart Object Removal checkboxes with counts. All of this is visual only.

### 5.11 Loupe

- **Layout:** canvas, a duplicates strip (CULL, stacked), the album filmstrip, and a bottom bar (counter, name, info, rating chip, flag, Fit / zoom menu, Before/After).
- **Canvas:** the photo is fitted and edits apply live. Click toggles Fit ↔ 100% at the pointer; drag pans; Space toggles zoom. On CULL after a cull it shows a rating-coloured frame and clickable face boxes. A draggable Image info card shows (mock) EXIF.
- **Rail (EDIT):** Manual Editing `E`, Crop & Rotate `R`, Masking `M` | Retouching `⇧F`, Background Changer `⇧B`, Object Removal `⇧J` | History. On CULL the rail has AI Culling; on TETHER it has Tethering.
- **Manual Editing:**
  - Histogram, Color Profile, AI Profile, Preset.
  - Sections: White Balance (WB profile, Temperature 2000–10000, Tint), Light (Exposure, Contrast, Highlights, Shadows, Whites, Blacks), Presence (Texture, Clarity, Dehaze, Vibrance, Saturation), Color Mixer, Color Grading, Detail, Calibration.
  - Each section header has a reset. Hovering a changed slider's label shows "Reset", and double-clicking the track resets it. One drag is one undo step.
- **Crop & Rotate:** aspect ratio presets, a straighten slider (−45…45°) and rotate/flip.
- **Masking / Retouching / Background / Object Removal:** panels that store values (see §3).
- **History:** this photo's steps, newest first, ending with Original.
- **Footer:** **Sync N photos** (when several are selected in the filmstrip) or **Paste** (after ⌘C), and **Reset** with a chevron for Reset All.
- **Esc** returns to Grid, except while Crop, Masking or Object Removal is active.

### 5.12 Survey (compare)

- **Availability:** CULL only, after a cull. It starts with the current image's duplicate set.
- **Layout:** at most two rows; the column count maximises photo size (fill^0.7 penalty); photos sit in 3:2 cells.
- **Cell:** active border, flag badge, hide (on hover), name (drag to reorder), rating chip and flag.
- **Mouse:** click activates; clicking the active photo zooms to 200%; ⌘-click removes it; the filmstrip replaces the set (⇧-click adds or removes).
- **Bottom bar:** "2 / 5 Photos", photos-in-view (1–8), Cycle duplicates, Sync zoom, Fit and zoom.
- **Keys:** Tab/⇧Tab, `.` `,`, ←/→ (sets), ⇧→ (add), `A` select (5★), `S` swap, `X` remove (Undo within 6 s), Space preview, Enter → Loupe, Esc unwinds.

### 5.13 Modals

| Modal | Opened by | Result |
|---|---|---|
| Cull settings | Start AI Cull / Restart | Step 1: Assisted or Automated (Recommended). Step 2: preferences. Start runs the cull |
| Edit settings | Explore Profiles | Start Editing (Browse / Professional / Instant) → Explore styles or Instant → Edit Settings → Start AI Edit |
| Export to Folder | Export menu, photo menu | Full export form. The toast always says "to Folder" |
| Sync / Copy settings | ⌘C, Sync | Groups of settings to copy or sync |
| Keyboard shortcuts | Rail keyboard icon | Searchable list of shortcuts |
| Tether setup | First tethered album | Camera, destination, naming. Cosmetic |

### 5.14 Keyboard (workspace)

| Key | Action |
|---|---|
| ← → | Previous / next visible photo |
| ↑ ↓ (Grid) | Row up / down |
| ⇧ + arrows | Grow range |
| ⌘A / ⌘D | Select all visible / keep current |
| 0–5 | Rate selection (Grid) or current (Loupe, Survey) |
| D / Y | Flag / highlight |
| G / L / N | Grid / Loupe / Survey |
| / | Toggle side panel |
| \ | Before / After (EDIT) |
| ⌘Z / ⇧⌘Z | Undo / redo (toast "Undone · …") |
| ⌘C / ⌘V | Copy / paste edit settings |
| E, R, M, ⇧F, ⇧B, ⇧J | Open Loupe on Editing, Crop, Masking, Retouching, Background, Object Removal |
| ⌘[ ⌘] F ⌫ ⌘' | Rotate, fullscreen, delete, clone (toast only) |

Keys are ignored while typing or while a dialog is open.

### 5.15 Theme (dark / light)

- The app starts in **dark** (Aftershoot DS v2 colours). A **sun / moon** icon button in the Home header and in the workspace AppBar switches between dark and **light** (Store V3 colours). Its label and tooltip read "Switch to light theme" or "Switch to dark theme".
- The switch is instant and covers every screen, dialog, menu, tooltip and toast. Photos are not affected.
- The choice is kept in the browser (`localStorage`, key `aftershoot-theme`), so it survives a reload. It is the only persisted setting.
- In light: grey page, white bars and panels, black primary buttons and checked controls, white menus and fields, and the inverse (dark) tooltip and toast.
- Component sizes and variant names follow DS v2 (for example buttons 24 / 28 / 32 / 36, tags 16 / 20 / 24, dialog widths 384–1260). No flow, copy or shortcut changed with this.

## 6. User flows (acceptance)

1. **Cull a bundled album:** Home → Seaside Wedding → Cull Now. The Grid shows AI Selections, stacked. Press `N` to compare a burst, `A` to pick, `→` for the next set.
2. **Create an album from memory cards:** New Album → name it → memory card row → Import 3 cards → untick a folder → Ingest & Create Album → genre + Cull → Create. The album opens on CULL with nothing culled. Then Start AI Cull → Automated → Start Culling. After 1.4 s, filters, faces and duplicates appear.
3. **Use photos in place:** New Album → import area → pick a folder → Import → Create Album.
4. **Leave and resume:** on the copy screen press Home. A Continue card appears; Continue restores the session.
5. **Edit:** EDIT & RETOUCH → Edit N Photos. Every photo is tagged Edited. Open Loupe (`L`), drag Exposure, `⌘Z` undoes it, `\` compares.
6. **Copy edits:** in Loupe ⌘C on the source, select targets, ⌘V. "Edit settings pasted to N photos".
7. **Export:** select photos → Export → Export to Folder… → Export N Photos → toast. After a cull or AI edit (and once photos are edited, if on CULL), the Export menu shows the Gallery card; Explore Gallery → toast. Export → Galleries → toast.
8. **Tethered shoot:** New Album → Tethered Shooting → setup dialog → Capture adds photos.
9. **Phone:** each flow above is usable at 375px width (drawers and bottom sheets replace side panels).
10. **Theme:** Home → sun icon → the app turns light. Open an album: the workspace is light too. Reload: it stays light. Moon icon → back to dark.

## 7. Known differences from the original RawUX prototype

- CSS filters replace WebGL; the histogram is simulated.
- No in-browser AI models: masks, inpainting and face detection are mocked.
- Pictures come from `picsum.photos` (seeded), so a network connection is needed.
- Responsive layouts are new. The original was desktop-only.
- Some known original bugs are deliberately **not** reproduced. For example, `D` in Survey works, and the Maybe chip shows the right colour.
- Clicking a step in the Loupe **History** panel undoes the whole album back to that step. The original rewrote only that photo.
- **Sync** in the Loupe footer copies all edit and crop values. The Sync settings ticks are shown but do not filter what is copied.
- The Instant AI Profile flow is one naming step, and ⌥↑/⌥↓ in Grid moves four rows.
- Not built: pinch-to-zoom on touch, crop-frame drag handles, real mask drawing, the AI Profile / Preset browse flyouts, drag-and-drop import and Finder search.

## Changelog

- 2026-12-30 — First version: scope, screens, flows and acceptance for the responsive React + MUI prototype.
- 2026-12-30 — Recorded the behaviours that differ from the original (History, Sync, Instant profile) and what is not built yet.
- 2026-12-30 — Every icon on every screen now uses the Phosphor set (closest match for each former Material Symbol). No change to flows, copy or behaviour.
- 2026-12-30 — New dark / light theme switch (sun/moon in the Home header and workspace AppBar, persisted in the browser; dark is the default). Light uses Store V3 colours, dark uses DS v2 colours. Components take DS v2 sizes, so some sizes shift slightly (dialogs 1028 / 672 / 512 px, 36px large buttons). No flow, copy or shortcut changed.
- 2026-12-30 — Export menu: after AI Culling or AI Editing, a "We've created a Gallery for you" banner with a static **Explore Gallery** CTA (toast for now, redirect later).
- 2026-12-30 — Export menu Gallery card: shorter message ("N photos ready to share."), Explore Gallery is now a hyperlink with an arrow-out icon, header icon and dismiss (x) removed.
- 2026-12-30 — Export menu: the Gallery banner is now a visual Gallery card (photo mosaic preview, primary Explore Gallery CTA) and is hidden while the "not edited yet" nudge shows. New **Galleries** entry in the Export menu (toast).

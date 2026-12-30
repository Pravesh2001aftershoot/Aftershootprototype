# Design System — Aftershoot DS v2 on MUI

> Living document. Update it in the same change as any token or component change (see [CLAUDE.md](CLAUDE.md), Rules 1–4).
> Live reference: **Storybook** (`npm run storybook` → http://localhost:6006), with Foundations pages for every token layer and stories for every component. The Storybook MCP server is served at `http://localhost:6006/mcp` (configured in `.mcp.json`).

Every component is built on **MUI — Material UI (`@mui/material` v9)**: `ButtonBase`, `Dialog`, `Menu`, `Slider`, `Snackbar`, `Tooltip`, `InputBase`, `Collapse`. Components are styled only through design tokens. The MUI theme ([src/design-system/theme/theme.ts](src/design-system/theme/theme.ts)) gets its palette from the semantic tokens and styles raw MUI surfaces (menus, dialogs, tooltips, backdrops) with component tokens.

```
src/design-system/
├─ tokens/
│  ├─ l0.ts               L0 primitives (raw values)
│  ├─ l1.semantic.ts      L1 semantic tokens: dark + light themes
│  ├─ l1.typography.ts    L1 named text styles
│  ├─ l1.components.ts    L1 component tokens
│  └─ index.ts            helpers t() c() p() space() radius() stroke() textStyle() + CSS emission
├─ theme/                 MUI theme + <DesignSystemProvider>
├─ components/<Name>/     <Name>.tsx + <Name>.stories.tsx
├─ docs/                  Storybook Foundations pages (MDX)
└─ index.ts               public API (features import only from here)
```

## 1. Token architecture

```
L0 primitive            L1 semantic (per theme)            L1 component
ui-color-blue-600  ──►  ui-surface-primary            ──►  c-button-primary-surface
ui-color-grey-875  ──►  ui-surface-1 (dark)           ──►  c-appbar-surface, c-rail-surface
ui-color-grey-0    ──►  ui-type-0 (dark)              ──►  c-tabs-item-type-selected
```

- All three layers are **TypeScript objects**, and they are the single source of truth. `buildTokenCss()` emits them as CSS custom properties: L0, typography and component tokens on `:root`; semantic tokens under `[data-theme="dark"]` and `[data-theme="light"]`. `<DesignSystemProvider mode>` mounts the CSS and sets `data-theme` on `<html>`, so portalled layers follow the theme too.
- Component tokens point at **semantic** variables. Switching theme re-themes every component without code changes.
- The MUI palette needs concrete colours, so it is **resolved** from semantic tokens per mode (`resolveSemantic(mode, token)`).

### Helpers (use these, never literals)

| Helper | Returns | Example |
|---|---|---|
| `t(token)` | Semantic var | `t('ui-surface-1')` → `var(--ui-surface-1)` |
| `c(token)` | Component var | `c('c-button-primary-surface')` |
| `p(token)` | Primitive var (decoration/status only) | `p('ui-color-blue-500')` |
| `space(n)` | Spacing var | `space(12)`: steps 0 1 2 4 6 8 10 12 16 20 24 28 32 36 40 44 48 52 56 60 64 |
| `radius(r)` | Radius var | `radius('lg')`: none 0 · xs 2 · sm 4 · md 6 · lg 8 · xl 12 · 2xl 16 · 3xl 24 · 4xl 36 · full |
| `stroke(n)` | Stroke width | 1 = 0.75px · 2 = 1px · 3 = 1.25px · 4 = 1.5px |
| `textStyle(name)` | `{fontFamily, fontSize, fontWeight, lineHeight, letterSpacing}` (+ uppercase for subheadings) | `textStyle('body-13r')` |
| `iconSize` | s 12 (S) · m 16 (M) · l 20 (L) · xl 24 (XL) | Phosphor icon sizes; no other sizes |

### 1.1 L0 — Primitives (`tokens/l0.ts`)

Raw values only. They were generated from the Aftershoot DS v2 `l0-tokens.scss` and are now owned here.

| Group | Tokens |
|---|---|
| Colour scales | `ui-color-{grey, amber, blue, emerald, fuchsia, green, indigo, orange, pink, purple, red, rose, sky, teal, violet, yellow}-{50…950}`, plus alpha variants (`ui-color-grey-200-alpha-10`…) and extras (`blue-350`, `blue-975`, `grey-75…1000`) |
| Spacing | `ui-spacing-0 … ui-spacing-82` |
| Radius | `ui-rounded-none, xs, sm, md, lg, xl, 2xl, 3xl, 4xl, full` |
| Stroke | `ui-stroke-1 … 4` |
| Font | `ui-font-family-base` (Geist), `ui-font-weight-{regular, medium, semibold}`, `ui-font-size-{2…20}`, `ui-line-height-{2…13}`, `ui-letter-spacing-{0, 1}` |

### 1.2 L1 — Semantic (`tokens/l1.semantic.ts`)

The same keys exist in both themes. Dark (the app) is the default; light is for Gallery views.

| Role | Tokens | Dark | Light |
|---|---|---|---|
| Text: strongest → faintest | `ui-type-0 … 4` | #fff, #e2e2e2, #ababab, #777, #474747 | #18181b, #474747, #71717a, #919191, #c6c6c6 |
| Text on inverse | `ui-type-0--inverse`, `-1--inverse`, `-2--inverse` | | |
| Accent text | `ui-type-accent`, `--default--error`, `--success`, `--warning`, `--disable`, `ui-type-white` | | |
| Surfaces | `ui-surface-0` (app bg) · `-1` (panel/bar) · `-2` (raised, menus) · `-3` (controls) | #111, #1c1c1c, #242424, #303030 | #fafafa, #fff, #f6f6f6, #e4e4e7 |
| Canvas / dialog | `ui-surface-canvas`, `ui-surface-dialog` | #171717, #111 | |
| Primary | `ui-surface-primary` + `--default--hover / active / disable` | #2563eb / #3b82f6 / #1d4ed8 | |
| Secondary | `ui-surface-secondary` + hover / active / disable | #303030 / #474747 | |
| Tertiary (ghost) | `ui-surface-tertiary` + hover / active | transparent / 5% / 10% | |
| Negative | `ui-surface-negative` + hover / active / disable | #dc2626 | |
| Inverse | `ui-surface-0--inverse`, `-1--inverse`, `-2--inverse` (toast, tooltip) | | |
| Status | `ui-surface-selected` (ingested seal), `ui-surface-info`, `ui-surface-warning` | | |
| Rating / colour label | `ui-rating-5` green · `-4` blue · `-3` yellow · `-2` red · `-1` purple · `-0` unrated | | |
| Borders | `ui-edge-0 … 6` (6 = default, 5 = subtle, 4 = active), `ui-edge-accent--default--focus` | | |
| Overlays | `ui-surface-transparent--overlay0 … 4`, `ui-surface-overlay-scrim` | | |
| Brand | `ui-brand-gradient-start / end` (One Click, Founders) | | |

### 1.3 L1 — Typography (`tokens/l1.typography.ts`)

Each style is four tokens (`-size`, `-weight`, `-line-height`, `-tracking`) that point at L0. Apply them with `textStyle()`.

| Style | Size / weight / line | Use |
|---|---|---|
| `heading-48sb`, `36sb`, `30sb`, `20sb` | 48/600/40, 36/600/36, 30/500/28, 20/500/24 | Marketing / empty hero |
| `heading-16sb`, `14sb`, `13sb` | 16/600/20, 14/600/20, 13/600/16 | Dialog titles, card titles |
| `body-16r`, `14r`, `13r`, `12r` | 400 weight | Body copy (13 is the workspace default) |
| `label-14m`, `13m`, `12m`, `11m`, `10m` | 500 weight | Buttons, menu items, badges |
| `subheading-12sb`, `11sb` | 600, 0.5px tracking, UPPERCASE | Section headers, tabs |

### 1.4 L1 — Component tokens (`tokens/l1.components.ts`)

Naming: `c-{component}-{variant?}-{part}-{state?}`. Parts are surface | type | edge | icon | track | thumb | fill. States are hover | active | disable | selected | focus.

| Component | Tokens |
|---|---|
| Button | `c-button-{primary, secondary, ghost, negative}-surface[-hover / -active / -disable]`, `c-button-{variant}-type`, `c-button-ghost-type-hover`, `c-button-type-disable`, `c-button-edge-focus`, `c-button-radius` |
| IconButton | `c-icon-button-icon[-hover / -selected]`, `c-icon-button-surface-{hover, selected}`, `c-icon-button-edge-selected` |
| Input | `c-input-surface`, `c-input-edge[-hover / -focus]`, `c-input-type[-placeholder]`, `c-input-label`, `c-input-underline` |
| Checkbox / Switch | `c-checkbox-edge`, `c-checkbox-surface-selected`, `c-checkbox-icon-selected`, `c-switch-track[-selected]`, `c-switch-thumb` |
| Slider | `c-slider-track`, `c-slider-fill[-accent]`, `c-slider-thumb`, `c-slider-thumb-halo`, `c-slider-label[-focus]` |
| Menu | `c-menu-surface`, `c-menu-edge`, `c-menu-item-type[-negative]`, `c-menu-item-surface-hover`, `c-menu-heading-type`, `c-menu-divider` |
| Dialog | `c-dialog-surface[-wide]`, `c-dialog-edge`, `c-dialog-scrim`, `c-dialog-title-type`, `c-dialog-body-type` |
| Tooltip / Toast | `c-tooltip-surface / type`, `c-toast-surface / type / action-type` |
| SegmentedTabs | `c-tabs-track`, `c-tabs-item-type[-selected]`, `c-tabs-item-surface-selected` |
| FilterButton | `c-filter-type[-active]`, `c-filter-surface-active`, `c-filter-edge-active`, `c-filter-badge-surface / type` |
| RatingChip | `c-rating-star-on / off`, `c-rating-surface-0…5` |
| Tag | `c-tag-surface / type`, `c-tag-{success, info, warning, count}-surface` |
| PhotoTile | `c-tile-surface[-hover / -selected]`, `c-tile-edge`, `c-tile-ring-{current, selected}`, `c-tile-name-type` |
| Workspace chrome | `c-appbar-surface`, `c-panel-surface`, `c-panel-section-title`, `c-rail-surface`, `c-canvas-surface`, `c-divider` |
| Progress | `c-progress-track / fill`, `c-spinner` |
| Banner | `c-banner-info-surface / edge`, `c-banner-type` |

The full list with live swatches is on the Storybook page **Foundations / Component Tokens**.

## 2. Components

All components are exported from `src/design-system/index.ts`. Each has a colocated `*.stories.tsx`.

### DesignSystemProvider
Root provider for the app and Storybook. Props: `mode: 'dark' | 'light'`, `children`. Mounts the token CSS, the MUI `ThemeProvider` and `CssBaseline`, global scrollbar, focus and reduced-motion rules, and sets `data-theme` on `<html>`.

### Icon
[Phosphor](https://phosphoricons.com) icon (`@phosphor-icons/react`), rendered as an inline `<svg class="ds-icon">`. Props: `name` (`IconName`: a Phosphor name in kebab-case, e.g. `folder-open`), `size` s | m | l | xl (S 12 · M 16 · L 20 · XL 24, default m), `filled`, `bold`, `color` (default `currentColor`). Regular weight by default; `filled` switches to the fill weight for active, selected, primary and status; `bold` is for tiny glyphs such as the checkbox tick. The svg carries `data-weight` (regular | fill | bold) for tests.

**Registry:** only icons listed in `src/design-system/components/Icon/icons.ts` can be used, and `IconName` is typed from it, so an unknown name fails the type-check. To add an icon, import its Phosphor component there and add its kebab-case key. Every prop that takes an icon (`Button.startIcon/endIcon`, `IconButton.icon`, `MenuItem.icon`, `Select`/`SegmentedTabs` option `icon`, `TextField.startIcon`, `Tag`, `Banner`, `EmptyState`, `FilterButton`, `SelectableCard`) is typed `IconName`. The Icon story **Registry** shows them all.

### Text
Typography primitive on MUI `Box`. Props: `variant` (named text style), `color` (any `ui-type-*` token), `truncate`, `component`.

### Button
MUI `ButtonBase`. Props: `variant` primary | secondary | ghost | negative; `size` 24 | 28 | 32 | 40; `startIcon` / `endIcon` (icon names); `fullWidth`; `loading`; `disabled`. States: hover, active, focus-visible ring, disabled.

### IconButton
Square icon-only button with a built-in tooltip. Props: `icon`, `label` (aria + tooltip), `size` 20 | 24 | 28 | 32 | 36, `iconSize`, `selected` (filled icon, raised surface and border), `tooltip`, `shortcut`, `color`, `filled`. `iconSize` defaults to l for 32px+ boxes and m otherwise. The icon switches to the fill weight on hover (React hover state, since Phosphor weights are separate glyphs).

### Tooltip
MUI `Tooltip` on the inverse surface with a 200ms delay. Props: `title`, `shortcut` (renders a `Kbd`), plus MUI tooltip props.

### Kbd
Keyboard-key badge. Props: `children`, `inverse` (for light surfaces).

### Spinner
Indeterminate ring. Props: `size` (px), `color`, `label`.

### ProgressBar
Determinate bar. Props: `value` 0–1, `height` 2 | 4 | 6, `label`.

### Dialog
MUI `Dialog`. Props: `open`, `onClose`, `title`, `subtitle`, `width` compact 540 | regular 700 | wide 988 | number, `onBack` (back arrow), `footer`, `tone` default | deep, `bare` (no header), `escapeCloses`, `paperSx`. It closes on Escape, the backdrop and X, and goes **full-screen below `sm`**.

### Menu
MUI `Menu`. It is portalled, flips when there's no room, and closes on outside click or Escape. **Menu** props: `open`, `anchorEl` or `position` (pointer menus), `width`, `align` left | right, `paperSx`. **MenuItem** props: `label`, `icon`, `shortcut`, `meta`, `checked` / `checkable`, `negative`, `disabled`, `selected`, `leading`, `submenu` (nested items, opened on hover or click), `submenuWidth`, `onClick`. **MenuHeading** props: `children`, `action`. **MenuDivider**.

### Select
Dropdown built on `Menu`. Props: `value`, `options` ({value, label, icon?, disabled?, group?, hint?}), `onChange`, `placeholder`, `appearance` boxed | underlined | link, `label`, `fullWidth`, `menuWidth`, `disabled`, `footer`, `size`. Options with the same `group` are listed under one heading.

### TextField
MUI `InputBase`. Props: `label`, `appearance` boxed | underlined, `startIcon`, `size` 24 | 28 | 32 | 40, `helper`, plus input props.

### Checkbox
Props: `checked`, `indeterminate` (dash), `onChange(checked, event)`, `label`, `size` 12 | 16, `disabled`, `ariaLabel`. Uses `role="checkbox"` with `aria-checked="mixed"` support.

### Switch
A 28×16 toggle. Props: `checked`, `onChange`, `label`, `labelPlacement` start | end, `disabled`, `ariaLabel`.

### Slider
### SliderRow
**Slider** is MUI `Slider` with a 4px track and a pill thumb. Props: `value`, `onChange`, `min`, `max`, `step`, `origin` (fill from here), `gradient` (colour track), `accent`. **SliderRow** is the editing row: a 96px label, the track and a readout. Props: `label`, `value`, `onChange`, `min`, `max`, `step`, `defaultValue`, `gradient`, `disabled`, `format`, `focused`. Hovering a changed label shows "Reset", and double-clicking the track resets.

### SegmentedTabs
A pill track with one selected segment. Props: `value`, `options` ({value, label?, icon?, tooltip?, shortcut?, disabled?, hidden?}), `onChange`, `variant` caps | default | icon, `size`, `fullWidth`, `ariaLabel`. Used for CULL / EDIT & RETOUCH, the Grid/Loupe/Survey switch and List/Grid.

### FilterButton
28px filter-bar trigger. Props: `label`, `icon`, `count` (badge), `active`, `caret`, `tooltip`, `iconFilled`.

### RatingChip
A coloured pill with five stars; the pill colour is the colour label. Props: `value` 0–5, `onChange` (clicking the current top star clears it; omit for display only), `size` sm | md. Also exports `ratingSurface(r)` and `RATING_COLOR_NAME`.

### Tag
Small pill. Props: `tone` neutral | success | info | warning | count | brand, `icon`, `size` 16 | 20, `title`.

### Toast
MUI `Snackbar`. A light toast at the bottom centre, one at a time. Props: `open`, `message`, `detail`, `actionLabel`, `actionShortcut`, `onAction`, `onClose`, `duration` (2600, or 5000 with an action). The app mounts one through `ToastHost` and `useAppStore.showToast`.

### PanelSection
Collapsible side-panel section. Props: `title`, `actions`, `adornment`, `defaultOpen`, `open` / `onToggle` (controlled), `last`, `children`.

### Banner
Blue info banner. Props: `title`, `body`, `icon`, `actionLabel`, `onAction`, `onDismiss`.

### EmptyState
Props: `icon`, `title`, `body`, `action`.

### PhotoTile
Tile for the album grid, the import grid and the filmstrip. The photo is fitted in a fixed-ratio frame. Props: `src`, `name`, `headerEnd`, `footer`, `selection` none | selected | current, `filter` (CSS filter for the edit preview), `overlay`, `aspect` (default 1.5), `onClick`, `onDoubleClick`, `onContextMenu`, `dense`, `imgStyle`, `ariaLabel`. Selection changes the fill and inner ring, never the layout.

### SelectableCard
Choice card for Create Album modes, cull modes and ingest routes. Props: `title`, `description`, `icon`, `selected`, `onClick`, `badge`, `children`, `layout` tile | row, `disabled`, `brand` (gradient title), `ariaLabel`.

## 3. Rules

1. Features compose DS components and never style raw MUI visual components directly.
2. No literal colours, spacing, radii or font sizes outside `tokens/`. Use the helpers.
3. DS components read colour only from **component tokens**. To restyle, change the token mapping, not the component.
4. Icons come only from `Icon` (Phosphor, registered in `icons.ts`), in the four sizes S 12 · M 16 · L 20 · XL 24.
5. Every component has stories covering each variant and state. Change the component, change its stories (Rule 4 in CLAUDE.md).
6. **Nestable controls**: `Checkbox`, `Switch`, `IconButton` and `RatingChip` stars render as `<span>` with the matching role (`checkbox`, `switch`, `button`, `radio`), keyboard activation from `ButtonBase`, and `tabIndex=0`, so they can sit inside clickable rows, menu items and tiles without invalid nested `<button>`s.
7. Accessibility: interactive components expose roles and labels (`aria-label`, `aria-pressed`, `aria-checked`, `role="tab"`). Focus-visible rings come from `ui-edge-accent--default--focus`.

## Changelog

- 2026-12-30 — First version: three token layers, MUI theme, 25 components, Storybook Foundations pages.
- 2026-12-30 — Checkbox, Switch, IconButton and RatingChip stars now render as role-bearing `<span>`s (fixes nested `<button>` in menu items and tiles). Dialog gets `aria-labelledby` from its title. The MUI backdrop scrim applies only to visible backdrops, so menus no longer dim the page.
- 2026-12-30 — Icons moved from Material Symbols to Phosphor (`@phosphor-icons/react`). `iconSize` keys renamed to s | m | l | xl (12/16/20/24). New typed icon registry (`icons.ts`, `IconName`, `iconNames`); every icon prop is typed `IconName`. Icon gets `bold` and `data-weight`; IconButton hover fill now uses state. Stories: Icon Bold/Sizes/Registry with play tests, IconButton HoverFill, Dialog WithBack play test.

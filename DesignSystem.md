# Design System — Aftershoot DS v2 on MUI

> Living document. Update it in the same change as any token or component change (see [CLAUDE.md](CLAUDE.md), Rules 1–4).
> Live reference: **Storybook** (`npm run storybook` → http://localhost:6010), with Foundations pages for every token layer and stories for every component. The Storybook MCP server is served at `http://localhost:6010/mcp` (configured in `.mcp.json`).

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

Sources: colour, size, variant and naming decisions follow the **Aftershoot Design System v2** Storybook (dark). The light theme and the layering logic follow the **Store V3 colour-token handover** (`handover.md` of that DS): three layers, a 3 roles × 5 states component matrix, one theme-mapping block, and inheritance through `data-theme` / `data-surface-area`. v2 `UNSAFE__*` escape-hatch props are deliberately **not** adopted; only the v2 prop logic is.

```
L0 primitive            L1 semantic (per theme)                 L1 component
ui-color-blue-600  ──►  ui-surface-primary--default (dark)  ──►  c-button-primary-surface
ui-color-grey-900  ──►  ui-surface-primary--default (light) ──►  (same token, re-themed)
ui-color-grey-0    ──►  ui-type-0 (dark)                    ──►  c-text-full
```

- All three layers are **TypeScript objects** and the single source of truth. `buildTokenCss()` emits CSS custom properties in this order:
  1. `:root`: L0 primitives and typography.
  2. `:root, [data-theme="dark"]`: dark semantic tokens.
  3. `[data-theme="light"]`: light semantic tokens.
  4. `:root, [data-theme], [data-surface-area]`: component tokens. They are re-declared on every theme or surface boundary, so a nested `data-theme="light"` island re-resolves them against its own semantic values (the handover inheritance trick).
  5. `[data-theme="light"]`: the **theme mapping** block (`l1ComponentThemeOverrides.light`).
- `<DesignSystemProvider mode>` mounts the CSS and sets `data-theme` on `<html>`, so portalled layers (menus, dialogs, tooltips) follow the theme. The app's theme comes from `useThemeStore` (sun/moon toggle).
- Component tokens point only at **semantic** tokens (or `transparent`), never at L0, and never use opacity or alpha on top of a token. Translucent fills are their own L0 `ui-color-transparent-*` primitives.
- The MUI palette needs concrete colours, so it is **resolved** from semantic tokens per mode (`resolveSemantic(mode, token)`); `resolveComponentRef` does the same for component tokens.

### Helpers (use these, never literals)

| Helper | Returns | Example |
|---|---|---|
| `t(token)` | Semantic var | `t('ui-surface-1')` → `var(--ui-surface-1)` |
| `c(token)` | Component var | `c('c-button-primary-surface-hover')` |
| `p(token)` | Primitive var (decoration/status only) | `p('ui-color-blue-500')` |
| `space(n)` | Spacing var | `space(12)`: steps 0 1 2 4 6 8 10 12 16 20 24 28 32 36 40 44 48 52 56 60 64 80 |
| `radius(r)` | Radius var | `radius('lg')`: none 0 · xs 2 · sm 4 · md 6 · lg 8 · xl 12 · 2xl 16 · 3xl 24 · 4xl 36 · full |
| `stroke(n)` | Stroke width | 0 = 0.5px · 1 = 0.75px · 2 = 1px · 3 = 1.25px · 4 = 1.5px |
| `textStyle(name, { uppercase? })` | `{fontFamily, fontSize, fontWeight, lineHeight, letterSpacing}`; `uppercase` adds `textTransform` and 0.5px tracking | `textStyle('13-r')`, `textStyle('11-sb', { uppercase: true })` |
| `iconSize` | s 12 (S) · m 16 (M) · l 20 (L) · xl 24 (XL) | Phosphor icon sizes; no other sizes |

### 1.1 L0 — Primitives (`tokens/l0.ts`)

Raw values only, taken from the v2 `l0` token sheet and owned here.

| Group | Tokens |
|---|---|
| Colour scales | `ui-color-{grey, amber, blue, emerald, fuchsia, green, indigo, orange, pink, purple, red, rose, sky, teal, violet, yellow}-{50…950}`, extras (`blue-350`, `blue-975`, `grey-75…1000`; `grey-900` = #181818) |
| Transparents | v2 naming `ui-color-transparent-{hue}-{step}-{alpha}` (e.g. `ui-color-transparent-grey-200-5`, `-grey-0-60`), and `ui-color-transparent-no-fill` |
| Spacing | `ui-spacing-0 … ui-spacing-82` (incl. `80`) |
| Radius | `ui-rounded-none, xs, sm, md, lg, xl, 2xl, 3xl, 4xl, full` |
| Stroke | `ui-stroke-0 … 4` (0 = 0.5px hairline) |
| Font | `ui-font-family-base` (Geist), `ui-font-weight-{regular, medium, semibold}`, `ui-font-size-{2…20}`, `ui-line-height-{2…13}`, `ui-letter-spacing-{0, 1}` |

### 1.2 L1 — Semantic (`tokens/l1.semantic.ts`)

Both themes have exactly the same keys (`l1Light` is typed `Record<L1Token, …>`). **Dark = DS v2** (the app default). **Light = Store V3** (opt-in through the theme switcher). Tokens that are identical in both themes (status fills, rating colours, scrims, brand gradient) live in one shared `statics` block.

| Role | Tokens | Dark (v2) | Light (Store V3) |
|---|---|---|---|
| Text, strongest → faintest | `ui-type-0 … 4` | grey 0 / 200 / 350 / **450** / 700 | grey 900 / 700 / **650** / **600** / 300 |
| Text on inverse | `ui-type-0--inverse … 4--inverse` | grey 900 / 700 / **650** / **600** / 300 | grey 50 / 200 / 350 / **450** / 700 |
| Accent / status text | `ui-type-accent`, `ui-type-accent--default--{error, success, warning, disable}`, `ui-type-white`, `ui-type-on-warning` (shared, grey-950: text on the amber fill) | blue-500 / **red-400** / green-600 / yellow-500 | blue-600 / red-600 / green-700 / amber-700 |
| Surfaces | `ui-surface-0` (app bg) · `-1` (bars, panels) · `-2` (raised) · `-3` (controls) · `-4` | v2 grey ramp | grey 50 / 0 / 75 / 150 / 100 |
| Canvas / dialog / inverse | `ui-surface-canvas`, `ui-surface-dialog`, `ui-surface-{0…3}--inverse` | | |
| Status fills | `ui-surface-{error, warning, info, success}-1`, `ui-surface-info`, `ui-surface-warning` | dark tints | -50 fills |
| Primary | `ui-surface-primary--default` + `--hover / --active / --disable` | blue-600 / 500 / 700 | grey-900 / 800 / 1000, disable grey-150 |
| Secondary | `ui-surface-secondary--default…` (+ `--inverse`) | grey | swapped with its inverse |
| Tertiary / clear | `ui-surface-tertiary--default…`, `ui-surface-clear--default…` | no-fill / no-fill / grey-200-5 | grey-950 alphas |
| Negative | `ui-surface-negative--default…` | red-600 | red-600, hover red-700 |
| Accent | `ui-surface-accent--default…` | blue | grey-900 |
| Rating / colour label | `ui-rating-0 … 5` | shared | shared |
| Borders | `ui-edge-0 … 7`, accent status edges, inverse edges, `ui-edge-accent--default--focus` | | grey 900 / 700 / 550 / 450 / 250 / 200 / 150 / 75; focus grey-900 |
| Overlays | `ui-surface-transparent--overlay0 … 4`, `ui-surface-overlay-scrim`, `ui-surface-transparent--{info, neutral, tag}` | grey-0 alphas | grey-950 alphas |
| Brand | `ui-brand-gradient-start / end` (One Click, Founders) | shared | shared |

**Contrast.** Values in **bold** were strengthened from the v2 / Store V3 originals so that text meets WCAG AA (4.5:1) on the surfaces it sits on. `ui-type-0 … 3` (and their inverse) pass on `ui-surface-0 … 2` in both themes; light `ui-type-3` also passes on `ui-surface-3` (the tab track). `ui-type-4` is deliberately below AA: it is the **disabled / decorative** tier, which WCAG exempts. Never use it for text people need to read.

The full list with both themes side by side is on **Foundations / L1 Semantic**.

### 1.3 L1 — Typography (`tokens/l1.typography.ts`)

v2 type scale, named `{size}-{weight}` (`sb` semibold · `m` medium · `r` regular). Each style is four tokens (`ui-text-{name}-size / -weight / -line-height / -tracking`) that point at L0. Apply them with `textStyle()` or `<Text variant>`.

| Style | Use |
|---|---|
| `48-sb`, `36-sb`, `30-sb`, `20-sb` | Marketing / empty hero |
| `16-sb`, `14-sb`, `13-sb`, `12-sb`, `11-sb`, `10-sb` | Dialog titles, card titles, section labels (with `uppercase`) |
| `16-r`, `14-r`, `13-r`, `12-r` | Body copy (13 is the workspace default) |
| `14-m`, `13-m`, `12-m`, `11-m`, `10-m` | Buttons, menu items, badges |

The old `subheading-*` styles are now `N-sb` with the **uppercase option** (`textStyle('11-sb', { uppercase: true })`, `<Text variant="11-sb" uppercase>`).

### 1.4 L1 — Component tokens (`tokens/l1.components.ts`)

**Naming.** Buttons and icon buttons use the handover's full matrix, generated by `matrix()`: `c-{component}-{variant}-{surface | type | edge}{'' | -hover | -active | -focus | -disable}`, i.e. 3 roles × 5 states per variant. Other components use `c-{component}-{part}-{state?}`.

| Component | Tokens |
|---|---|
| Button | matrix for `primary, secondary, outlined, text, negative, hyperlink`; `c-button-text-edge-selected` |
| IconButton | matrix for `primary, secondary, outlined, text, negative`; `c-icon-button-{surface, type, edge}-selected` |
| Text | `c-text-{full, primary, secondary, tertiary, quaternary, disabled, white, accent, accent-inverse, error, success, warning, full-inverse, primary-inverse, secondary-inverse, tertiary-inverse}` |
| Input | `c-input-surface[-error / -success]`, `c-input-edge[-hover / -focus / -disable / -error / -success]`, `c-input-type[-placeholder / -disable]`, `c-input-icon`, `c-input-label[-focus]`, `c-input-required`, `c-input-caption[-error / -success]`, `c-input-underline[-hover]`, `c-input-inline-surface-hover` |
| Checkbox / Switch | `c-checkbox-{surface, edge[-hover / -focus], surface-selected[-hover / -disable], icon-selected[-disable], label[-disable]}`, `c-switch-{track[-disable / -selected[-hover / -disable]], edge-focus, thumb[-hover / -selected / -disable], label}` |
| Slider | `c-slider-track[-disable]`, `c-slider-fill[-accent]`, `c-slider-thumb[-disable]`, `c-slider-thumb-halo`, `c-slider-label[-focus / -disable]` |
| Menu | `c-menu-surface`, `c-menu-edge`, `c-menu-item-{type, surface-hover, selected, disable, icon, meta}`, `c-menu-divider` |
| Dialog | `c-dialog-surface[-wide]` (wide = deep tone), `c-dialog-edge`, `c-dialog-scrim`, `c-dialog-title-type`, `c-dialog-body-type` |
| Tooltip / Toast | `c-tooltip-surface / type`; `c-toast-surface / type / action-type` (action = `ui-type-accent--inverse`, since the toast sits on the inverse surface), `c-toast-icon-{info, success, error, warning}`, `c-toast-close` |
| Tabs (SegmentedTabs) | `c-tabs-track`, `c-tabs-item-type[-hover / -selected / -disable]`, `c-tabs-item-surface-{hover, selected}`, `c-tabs-item-edge-focus`, `c-tabs-divider`, `c-tabs-indicator`, `c-tabs-count-{surface, type}[-selected]` |
| FilterButton | `c-filter-surface[-hover]`, `c-filter-edge-hover`, `c-filter-type[-active / -disable]`, `c-filter-surface-active`, `c-filter-badge-*` |
| RatingChip | `c-rating-star-on / off`, `c-rating-surface-0…5` |
| Tag | `c-tag-filled-surface`, `c-tag-{variant}-type`, `c-tag-{variant}-soft-{surface, edge}`, `c-tag-{variant}-color-surface`, `c-tag-neutral-color-type`, `c-tag-warning-color-type` (dark text on amber), `c-tag-color-type`, `c-tag-brand-{start, end, type}` |
| Kbd | `c-key-{surface, edge, type}`, `c-key-inverted-{surface, edge, type}` |
| Banner | `c-banner-{neutral, success, info, warning, error}-{surface, edge, icon}`, `c-banner-type`, `c-banner-body-type` (type-1, so the body passes on the warning tint) |
| Progress / Spinner | `c-progress-track`, `c-progress-fill[-success / -error]`, `c-progress-meta-type`, `c-spinner`, `c-spinner-track` |
| PhotoTile | `c-tile-surface[-hover / -selected]`, `c-tile-edge`, `c-tile-ring-{current, selected}`, `c-tile-name-type` |
| SelectableCard / EmptyState | `c-card-surface[-hover / -selected]`, `c-card-edge[-selected]`, `c-card-{icon, title, body}`, `c-card-type-disable`; `c-empty-{icon, title, body}` |
| GalleryCard | `c-gallery-card-{surface, edge}`, `c-gallery-card-thumb-{surface, icon}` (empty tile), `c-gallery-card-chip-{surface, type}` (name and "+N" chips on photos, same in both themes), `c-gallery-card-{title, body}` |
| Workspace chrome | `c-appbar-surface`, `c-panel-surface`, `c-panel-section-title`, `c-rail-surface`, `c-canvas-surface`, `c-divider` |

**Theme mapping (light).** Most component tokens re-theme for free because they point at semantic tokens. The few where Store V3 makes a *different decision* in light (not just a different colour) are re-pointed in `l1ComponentThemeOverrides.light`, emitted under `[data-theme="light"]`:

| Token | Dark → | Light → |
|---|---|---|
| `c-menu-surface` / `c-menu-edge` | surface-2 / edge-5 | surface-1 / edge-6 |
| `c-input-surface` / `c-input-edge` | surface-2 / edge-6 | surface-1 / edge-4 |
| `c-key-surface` | surface-2 | surface-1 |
| `c-tabs-track` / `c-tabs-item-surface-selected` / `c-tabs-item-surface-hover` | surface-0 / surface-3 / surface-2 | surface-3 / surface-1 / surface-2 |
| `c-tag-filled-surface` | surface-transparent--tag | surface-3 |
| `c-panel-surface` | surface-canvas | surface-1 |

The full list with live swatches is on **Foundations / Component Tokens**, including the theme-mapping table.

## 2. Components

All components are exported from `src/design-system/index.ts`. Each has a colocated `*.stories.tsx`. Names stay the project's own; the v2 equivalent is noted where it differs. Sizes and variants follow v2. A **prototype extension** is something v2 does not have.

### DesignSystemProvider
Root provider for the app and Storybook. Props: `mode: 'dark' | 'light'`, `children`. Mounts the token CSS, the MUI `ThemeProvider` and `CssBaseline`, global scrollbar, focus and reduced-motion rules, and sets `data-theme` on `<html>`. Storybook's toolbar switches between **Dark (DS v2 · App)** and **Light (Store V3)**.

### Icon
[Phosphor](https://phosphoricons.com) icon (`@phosphor-icons/react`), rendered as an inline `<svg class="ds-icon">`. Props: `name` (`IconName`: a Phosphor name in kebab-case, e.g. `folder-open`), `size` s | m | l | xl (S 12 · M 16 · L 20 · XL 24, default m), `filled`, `bold`, `color` (default `currentColor`). Regular weight by default; `filled` switches to the fill weight for active, selected, primary and status; `bold` is for tiny glyphs such as the checkbox tick. The svg carries `data-weight` (regular | fill | bold) for tests.

**Registry:** only icons listed in `src/design-system/components/Icon/icons.ts` can be used, and `IconName` is typed from it, so an unknown name fails the type-check. To add an icon, import its Phosphor component there and add its kebab-case key (recent additions: `moon`, `sun`, `warning-circle`, `x-circle`). Every prop that takes an icon (`Button.prefixIcon/suffixIcon`, `IconButton.icon`, `MenuItem.icon`, `Select`/`SegmentedTabs` option `icon`, `TextField.prefixIcon`, `Tag.prefixIcon/suffixIcon`, `Kbd.icon`, `Toast.icon`, `Banner.icon`, `EmptyState`, `FilterButton`, `SelectableCard`) is typed `IconName`. The Icon story **Registry** shows them all.

### Text
*(v2 Typography)* Typography primitive on MUI `Box`. Props: `variant` (`TextStyleName`, default `13-r`), `color` (`TextColor`: full · primary · secondary · tertiary · quaternary · disabled · white · accent · accent-inverse · error · success · warning · full-inverse · primary-inverse · secondary-inverse · tertiary-inverse, read through `c-text-*`; `tertiary` is the faintest AA colour, and `quaternary` / `disabled` are for disabled or decorative text only), `truncate`, `noWrap`, `italic`, `uppercase` (extension), `component`.

### Button
MUI `ButtonBase`. Props: `variant` primary | **secondary** (default) | outlined | text | negative | hyperlink; `size` xs 24 | **sm 28** (default) | md 32 | lg 36 (text 10-m / 12-m / 12-m / 14-m, icon s / s / m / m); `prefixIcon` / `suffixIcon`; `isActive` (pressed look, sets `aria-pressed`); `fullWidth`; `loading` (extension); `disabled`. States come from the 3 × 5 matrix: hover, active, focus-visible ring, disabled.

### IconButton
Square icon-only button with a built-in tooltip. Props: `icon`, `label` (aria + tooltip), `variant` primary | secondary | outlined | **text** (default) | negative, `size` 2xs 20 (extension) | **xs 24** | sm 28 | md 32 | lg 36, `iconSize` (override), `isActive` (filled icon, raised surface and inset edge), `tooltip`, `shortcut`, `filled`. The icon switches to the fill weight on hover. There is no `color` prop: to tint the icon in a one-off, target `& .ds-icon` in `sx`.

### Tooltip
MUI `Tooltip` on the inverse surface with a 200ms delay. Props: `title`, `shortcut` (renders a `Kbd`), `variant` small (default, 240 max) | big (280 max), `compact`, plus MUI tooltip props.

### Kbd
*(v2 Key)* Keyboard-key badge. Props: `children` or `icon`, `size` **default 16** | xs 24 | sm 28 | md 32 | lg 36, `color` default | inverted (on inverse surfaces such as tooltips), `isHug` (grow with the label, default true).

### Spinner
Indeterminate ring. Props: `size` (px), `color`, `label`. The ring track uses `c-spinner-track`, with no opacity.

### ProgressBar
Props: `value` 0–1, `size` sm 2px | md 4px, `state` default | inProgress | completed | success | error, `variant` determinate | indeterminate, `label`.

### Dialog
*(v2 Modal)* MUI `Dialog`. Props: `open`, `onClose`, `title`, `subtitle`, `size` 2xs 384 | xs 448 | **sm 512** (default) | md 672 | lg 800 | xl 1028 | 2xl 1260, `fullWidth`, `onBack` (back arrow), `footer`, `tone` default | deep, `bare` (no header; pass `aria-label`), `closeOnEscape`, `closeOnBackdropClick`, `paperSx`. It closes on Escape, the backdrop and X, and goes **full-screen below `sm`**. v2 modal min-heights are not adopted.

### Menu
*(v2 DropdownMenu)* MUI `Menu`. It is portalled, flips when there's no room, and closes on outside click or Escape. **Menu** props: `open`, `anchorEl` or `position` (pointer menus), `width`, `align` left | right, `itemSize` **sm** (32px rows, 12-r) | md (44px rows, 14-r), `paperSx`. **MenuItem** props: `label`, `icon`, `shortcut`, `meta`, `checked` / `checkable`, `negative`, `disabled` (token colours, no opacity), `selected`, `leading`, `submenu` (nested items, opened on hover or click), `submenuWidth`, `onClick`. **MenuHeading** props: `children`, `action`. **MenuDivider**.

### Select
Dropdown built on `Menu`. Props: `value`, `options` ({value, label, icon?, disabled?, group?, hint?}), `onChange`, `placeholder`, `variant` **outlined** | underlined | link, `size` (same as TextField, default sm), `label`, `fullWidth`, `menuWidth`, `disabled`, `footer`. Options with the same `group` are listed under one heading.

### TextField
*(v2 InputField)* MUI `InputBase`. Props: `label` (linked by id), `variant` **outlined** | underlined, `size` xs 24 (extension) | **sm 28** | md 32 | lg 36, `status` default | error | success, `helperText` (turns red or green with `status`), `required` (asterisk), `prefixIcon`, plus input props. Exports `fieldSizes`, `FieldSize`, `FieldVariant`, `FieldStatus`.

### Checkbox
Props: `checked`, `indeterminate` (dash), `onChange(checked, event)`, `label`, `size` sm 12 | **md 16** | lg 20, `disabled`, `ariaLabel`. Uses `role="checkbox"` with `aria-checked="mixed"` support; hover, focus and disabled states come from tokens.

### Switch
Props: `checked`, `onChange`, `label`, `labelPlacement` start | end, `size` **sm 32×12** | md 40×16 | lg 48×20, `disabled`, `ariaLabel`.

### Slider
### SliderRow
**Slider** is MUI `Slider`. Props: `value`, `onChange`, `min`, `max`, `step`, `origin` (fill from here), `gradient` (colour track), `accent`, `size` **medium** (4px track, 6×16 thumb, 8×18 on hover) | small (2px, 5×12), `disabled` (token colours). **SliderRow** is the editing row: a 96px label, the track and a readout. Props: `label`, `value`, `onChange`, `min`, `max`, `step`, `defaultValue`, `gradient`, `disabled` (also disables the label's reset button), `format`, `focused`. Hovering a changed label shows "Reset", and double-clicking the track resets.

### SegmentedTabs
*(v2 Tabs)* Props: `value`, `options` ({value, label?, icon?, tooltip?, shortcut?, disabled?, hidden?, count?}), `onChange`, `variant` **fill** (pill track with dividers) | bottomStroke (underline indicator) | icon (extension), `size` xs 20 | s 24 | m 36 (tab height; the fill track adds 2px), `uppercase` (extension, section-label tabs), `fullWidth`, `ariaLabel`. An option `count` renders a counter badge. Used for CULL / EDIT & RETOUCH, the Grid/Loupe/Survey switch and List/Grid. v2 `leftStroke` is not implemented.

### FilterButton
28px filter-bar trigger (v2 chip states: hover surface and edge, focus outline, disabled). Props: `label`, `icon`, `count` (badge), `active`, `caret`, `tooltip`, `iconFilled`, `disabled`.

### RatingChip
A coloured pill with five stars; the pill colour is the colour label. Props: `value` 0–5, `onChange` (clicking the current top star clears it; omit for display only), `size` sm | md. Also exports `ratingSurface(r)` and `RATING_COLOR_NAME`.

### Tag
Small pill. Props: `label` / `children`, `variant` **neutral** | success | warning | info | error | brand (extension), `backgroundStyle` **filled** | outline | color, `backgroundOpacity` default | soft, `size` xs 16 (extension) | **s 20** | m 24, `prefixIcon`, `suffixIcon`, `title`. For count badges on photos, features use `t('ui-surface-transparent--tag')` directly.

### Toast
MUI `Snackbar`. One toast at a time, at the bottom centre, on the inverse surface. Props: `open`, `message`, `detail` (extension), `variant` **basic** | info | success | error | warning (each with its icon), `icon` (override), `actionLabel`, `actionShortcut`, `onAction`, `closable`, `onClose`, `duration` (2600, or 5000 with an action). The app mounts one through `ToastHost` and `useAppStore.showToast`.

### PanelSection
Collapsible side-panel section. Props: `title`, `actions`, `adornment`, `defaultOpen`, `open` / `onToggle` (controlled), `last`, `children`.

### Banner
*(v2 AlertBanner)* Props: `header`, `message`, `variant` **neutral** | success | info | warning | error, `icon` (override, or `false` to hide), `actions` ({label, onClick}[]), `onClose`, `alignment` horizontal | vertical.

### GalleryCard
*(prototype extension)* Promo card that previews a Gallery. A 96px photo mosaic (one large cover tile, two small tiles) sits above a header, a short message and one hyperlink CTA with an arrow-out icon. No header icon and no dismiss. Props: `header`, `message`, `photos` (URLs; the first three fill the mosaic, missing ones show a placeholder icon), `count` (total photos; adds a "+N" chip on the last tile when over 3, default `photos.length`), `name` (chip on the cover), `actionLabel` (default "Explore Gallery"), `onAction` (no CTA without it). Composes `Button` (hyperlink) and `Icon`. Used at the top of the workspace Export menu.

### EmptyState
Props: `icon`, `title`, `body`, `action`. Colours come from `c-empty-*`.

### PhotoTile
Tile for the album grid, the import grid and the filmstrip. The photo is fitted in a fixed-ratio frame. Props: `src`, `name`, `headerEnd`, `footer`, `selection` none | selected | current, `filter` (CSS filter for the edit preview), `overlay`, `aspect` (default 1.5), `onClick`, `onDoubleClick`, `onContextMenu`, `dense`, `imgStyle`, `ariaLabel`. Selection changes the fill and inner ring, never the layout.

### SelectableCard
Choice card for Create Album modes, cull modes and ingest routes. Props: `title`, `description`, `icon`, `selected`, `onClick`, `badge`, `children`, `layout` tile | row, `disabled` (token colours), `brand` (gradient title), `ariaLabel`. Colours come from `c-card-*`.

### Not adopted from v2
v2 components with no use in this prototype are not ported yet: Avatar, Badge, Radio, NumberStepper, Divider, Table, StarBox and others. Port them as DS components (with stories and an entry here) when a screen needs them.

## 3. Rules

1. Features compose DS components and never style raw MUI visual components directly.
2. No literal colours, spacing, radii or font sizes outside `tokens/`. Use the helpers.
3. DS components read colour only from **component tokens**. To restyle, change the token mapping, not the component.
4. Icons come only from `Icon` (Phosphor, registered in `icons.ts`), in the four sizes S 12 · M 16 · L 20 · XL 24.
5. Every component has stories covering each variant and state. Change the component, change its stories (Rule 4 in CLAUDE.md).
6. **Nestable controls**: `Checkbox`, `Switch`, `IconButton` and `RatingChip` stars render as `<span>` with the matching role (`checkbox`, `switch`, `button`, `radio`), keyboard activation from `ButtonBase`, and `tabIndex=0`, so they can sit inside clickable rows, menu items and tiles without invalid nested `<button>`s.
7. Accessibility: interactive components expose roles and labels (`aria-label`, `aria-pressed`, `aria-checked`, `role="tab"`). Focus-visible rings come from `ui-edge-accent--default--focus`.
8. **No opacity on tokens**: disabled and translucent looks come from their own tokens (`-disable`, `ui-color-transparent-*`), never from `opacity` or alpha on a token.
9. **No escape hatches**: v2 `UNSAFE__*` props are not ported. Restyle through tokens or `sx` layout only.

## Changelog

- 2026-12-30 — First version: three token layers, MUI theme, 25 components, Storybook Foundations pages.
- 2026-12-30 — Checkbox, Switch, IconButton and RatingChip stars now render as role-bearing `<span>`s (fixes nested `<button>` in menu items and tiles). Dialog gets `aria-labelledby` from its title. The MUI backdrop scrim applies only to visible backdrops, so menus no longer dim the page.
- 2026-12-30 — Icons moved from Material Symbols to Phosphor (`@phosphor-icons/react`). `iconSize` keys renamed to s | m | l | xl (12/16/20/24). New typed icon registry (`icons.ts`, `IconName`, `iconNames`); every icon prop is typed `IconName`. Icon gets `bold` and `data-weight`; IconButton hover fill now uses state. Stories: Icon Bold/Sizes/Registry with play tests, IconButton HoverFill, Dialog WithBack play test.
- 2026-12-30 — Aligned with Aftershoot DS v2 (dark) and Store V3 (light). L0: `grey-900` #181818, transparents renamed to `ui-color-transparent-*`, `spacing-80`, `stroke-0`. L1 semantic: full v2 dark set and a new Store V3 light set with the same keys. Typography renamed to v2 `{size}-{weight}` with an `uppercase` option. Component tokens: 3 roles × 5 states matrix for Button/IconButton, new token groups (text, key, tag, banner, card, toast icons…), `[data-surface-area]` inheritance and a light theme-mapping block; removed `c-button-radius`. Components take v2 sizes, variants and prop names (Button, IconButton, Text, Tag, Checkbox, Switch, TextField, Select, SegmentedTabs, Dialog, Kbd, Tooltip, Toast, Banner, ProgressBar, Menu, Slider, FilterButton, Spinner, EmptyState, SelectableCard); IconButton `color` removed; new icons moon, sun, warning-circle, x-circle.
- 2026-12-30 — Text contrast raised to WCAG AA in both themes: dark `ui-type-3` grey-500→450 and error red-500→400; light `ui-type-2` grey-550→650 and `ui-type-3` grey-450→600; inverse type-2/3 to match. New shared `ui-type-on-warning` and `c-tag-warning-color-type` (dark text on the amber warning tag). `c-banner-body-type` → type-1; `c-toast-action-type` → `ui-type-accent--inverse`. `ui-type-4` documented as the disabled/decorative tier. SliderRow's label button is now `disabled` in disabled rows.
- 2026-12-30 — New GalleryCard component (prototype extension) with `c-gallery-card-*` component tokens and stories.
- 2026-12-30 — GalleryCard: removed the header icon (`icon` prop, `c-gallery-card-icon` token) and the dismiss (`onClose`); the CTA is now a hyperlink Button with an arrow-out icon. Stories updated (Dismissible removed).

/**
 * L1 — Component tokens.
 *
 * One token per visual decision of a design-system component. Each value points at an
 * L1 semantic token (never L0, except sizes), or is `transparent` so every state of
 * every role still has a value. Components read ONLY these tokens for colour, so
 * re-skinning a component never touches its code.
 *
 * Naming: c-{component}[-{variant}]-{part}[-{state}]
 *   part  → surface | type | edge | icon | track | thumb | fill | …
 *   state → (none) | hover | active | focus | disable | selected
 *
 * Interactive variants (Button, IconButton) carry the full matrix from handover.md §4:
 *   3 roles (surface · type · edge) × 5 states (default · hover · active · focus · disable).
 *   `-active` = pressed (and `isActive`); `-edge-focus` is the 2px focus outline;
 *   `-disable` uses solid / named tokens, never opacity.
 *
 * Variant names and per-variant L1 targets follow the Aftershoot Design System v2
 * Storybook (button, icon-button, tag, tabs, input-field, key, dropdown-menu, …).
 *
 * Theme mapping: `l1ComponentThemeOverrides.light` re-points the few component tokens
 * that need a DIFFERENT L1 token in the light theme (component → L1, never → L0).
 */
import type { L0Token } from './l0';
import type { L1Token, ThemeMode } from './l1.semantic';

type Ref = { l1: L1Token } | { l0: L0Token } | 'transparent';
const s = (l1: L1Token): Ref => ({ l1 });
const T: Ref = 'transparent';

const STATES = ['', '-hover', '-active', '-focus', '-disable'] as const;
type State = (typeof STATES)[number];
type Five = readonly [Ref, Ref, Ref, Ref, Ref];
type Role = 'surface' | 'type' | 'edge';

/** Full 3 × 5 matrix for one interactive variant. Order: default, hover, active, focus, disable. */
function matrix<C extends string, V extends string>(comp: C, variant: V, roles: Record<Role, Five>) {
  const out = {} as Record<`c-${C}-${V}-${Role}${State}`, Ref>;
  (Object.keys(roles) as Role[]).forEach((role) =>
    STATES.forEach((st, i) => {
      out[`c-${comp}-${variant}-${role}${st}` as `c-${C}-${V}-${Role}${State}`] = roles[role][i];
    }),
  );
  return out;
}

const FOCUS = s('ui-edge-accent--default--focus');
const noEdge: Five = [T, T, T, FOCUS, T];
const DISABLE_TYPE = s('ui-type-accent--default--disable');

export const l1Components = {
  // ── Button (v2: primary · secondary · outlined · text · negative · hyperlink) ──
  ...matrix('button', 'primary', {
    surface: [s('ui-surface-primary'), s('ui-surface-primary--default--hover'), s('ui-surface-primary--default--active'), s('ui-surface-primary--default--focus'), s('ui-surface-primary--default--disable')],
    type: [s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), DISABLE_TYPE],
    edge: noEdge,
  }),
  ...matrix('button', 'secondary', {
    surface: [s('ui-surface-3'), s('ui-edge-5'), s('ui-surface-secondary--default--active'), s('ui-surface-3'), s('ui-surface-3')],
    type: [s('ui-type-0'), s('ui-type-0'), s('ui-type-0'), s('ui-type-0'), DISABLE_TYPE],
    edge: noEdge,
  }),
  ...matrix('button', 'outlined', {
    surface: [T, T, T, T, T],
    type: [s('ui-type-2'), s('ui-type-2'), s('ui-type-2'), s('ui-type-2'), DISABLE_TYPE],
    edge: [s('ui-edge-4'), s('ui-edge-3'), s('ui-edge-3'), FOCUS, s('ui-edge-6--default--disable')],
  }),
  ...matrix('button', 'text', {
    surface: [s('ui-surface-clear'), s('ui-surface-clear--default--hover'), s('ui-surface-clear--default--active'), s('ui-surface-clear--default--focus'), s('ui-surface-clear--default--disable')],
    type: [s('ui-type-2'), s('ui-type-1'), s('ui-type-0'), s('ui-type-1'), DISABLE_TYPE],
    edge: noEdge,
  }),
  ...matrix('button', 'negative', {
    surface: [s('ui-surface-negative'), s('ui-surface-negative--default--hover'), s('ui-surface-negative--default--active'), s('ui-surface-negative--default--focus'), s('ui-surface-negative--default--disable')],
    type: [s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-3')],
    edge: noEdge,
  }),
  ...matrix('button', 'hyperlink', {
    surface: [T, T, T, T, T],
    type: [s('ui-surface-accent--inverse--disable'), s('ui-edge-6--inverse--disable'), s('ui-surface-accent--inverse--disable'), s('ui-surface-accent--inverse--disable'), DISABLE_TYPE],
    edge: noEdge,
  }),
  /** `isActive` on the text variant draws an edge. */
  'c-button-text-edge-selected': s('ui-edge-4'),

  // ── IconButton (v2: primary · secondary · outlined · text · negative) ─────
  ...matrix('icon-button', 'primary', {
    surface: [s('ui-surface-primary'), s('ui-surface-primary--default--hover'), s('ui-surface-primary--default--active'), s('ui-surface-primary--default--focus'), s('ui-surface-primary--default--disable')],
    type: [s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-4')],
    edge: noEdge,
  }),
  ...matrix('icon-button', 'secondary', {
    surface: [s('ui-surface-3'), s('ui-edge-5'), s('ui-surface-secondary--default--active'), s('ui-surface-3'), s('ui-surface-3')],
    type: [s('ui-type-1'), s('ui-type-1'), s('ui-type-1'), s('ui-type-1'), s('ui-type-4')],
    edge: noEdge,
  }),
  ...matrix('icon-button', 'outlined', {
    surface: [T, T, T, T, T],
    type: [s('ui-type-0'), s('ui-type-0'), s('ui-type-0'), s('ui-type-0'), s('ui-type-4')],
    edge: [s('ui-edge-5'), s('ui-edge-4'), s('ui-edge-4'), FOCUS, s('ui-edge-6--default--disable')],
  }),
  ...matrix('icon-button', 'text', {
    surface: [s('ui-surface-clear'), s('ui-surface-clear--default--hover'), s('ui-surface-clear--default--active'), s('ui-surface-clear--default--focus'), s('ui-surface-clear--default--disable')],
    type: [s('ui-type-2'), s('ui-type-1'), s('ui-type-0'), s('ui-type-0'), s('ui-type-4')],
    edge: noEdge,
  }),
  ...matrix('icon-button', 'negative', {
    surface: [s('ui-surface-negative'), s('ui-surface-negative--default--hover'), s('ui-surface-negative--default--active'), s('ui-surface-negative--default--focus'), s('ui-surface-negative--default--disable')],
    type: [s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-white'), s('ui-type-4')],
    edge: noEdge,
  }),
  /** `isActive` (selected tool / toggle): raised fill + 0.5px inset edge. */
  'c-icon-button-surface-selected': s('ui-surface-clear--default--active'),
  'c-icon-button-type-selected': s('ui-type-0'),
  'c-icon-button-edge-selected': s('ui-edge-4'),

  // ── InputField / TextField / Select (v2 input-field) ──────────────────────
  'c-input-surface': s('ui-surface-2'),
  'c-input-surface-error': s('ui-surface-transparent--input--error'),
  'c-input-surface-success': s('ui-surface-transparent--input--success'),
  'c-input-edge': s('ui-edge-6'),
  'c-input-edge-hover': s('ui-edge-4'),
  'c-input-edge-focus': s('ui-edge-accent--default--focus'),
  'c-input-edge-disable': s('ui-edge-6--default--disable'),
  'c-input-edge-error': s('ui-type-accent--default--error'),
  'c-input-edge-success': s('ui-type-accent--default--success'),
  'c-input-type': s('ui-type-1'),
  'c-input-type-placeholder': s('ui-type-3'),
  'c-input-type-disable': s('ui-type-4'),
  'c-input-icon': s('ui-type-3'),
  'c-input-label': s('ui-type-2'),
  'c-input-label-focus': s('ui-type-1'),
  'c-input-required': s('ui-type-accent'),
  'c-input-caption': s('ui-type-3'),
  'c-input-caption-error': s('ui-type-accent--default--error'),
  'c-input-caption-success': s('ui-type-accent--default--success'),
  'c-input-underline': s('ui-edge-4'),
  'c-input-underline-hover': s('ui-edge-3'),
  'c-input-inline-surface-hover': s('ui-surface-2'),

  // ── Checkbox (v2) ─────────────────────────────────────────────────────────
  'c-checkbox-surface': s('ui-edge-6'),
  'c-checkbox-edge': s('ui-type-accent--default--disable'),
  'c-checkbox-edge-hover': s('ui-edge-3'),
  'c-checkbox-edge-focus': s('ui-edge-accent--default--focus'),
  'c-checkbox-surface-selected': s('ui-surface-accent'),
  'c-checkbox-surface-selected-hover': s('ui-surface-accent--default--hover'),
  'c-checkbox-surface-selected-disable': s('ui-surface-accent--default--disable'),
  'c-checkbox-icon-selected': s('ui-type-white'),
  'c-checkbox-icon-selected-disable': s('ui-type-4'),
  'c-checkbox-label': s('ui-type-1'),
  'c-checkbox-label-disable': s('ui-type-4'),

  // ── Switch (v2) ───────────────────────────────────────────────────────────
  'c-switch-track': s('ui-surface-3'),
  'c-switch-track-disable': s('ui-surface-2'),
  'c-switch-track-selected': s('ui-surface-accent'),
  'c-switch-track-selected-hover': s('ui-surface-accent--default--hover'),
  'c-switch-track-selected-disable': s('ui-surface-accent--default--disable'),
  'c-switch-edge-focus': s('ui-edge-accent--default--focus'),
  'c-switch-thumb': s('ui-type-2'),
  'c-switch-thumb-hover': s('ui-type-1'),
  'c-switch-thumb-selected': s('ui-type-white'),
  'c-switch-thumb-disable': s('ui-type-1--inverse'),
  'c-switch-label': s('ui-type-1'),

  // ── Slider ────────────────────────────────────────────────────────────────
  'c-slider-track': s('ui-surface-3'),
  'c-slider-fill': s('ui-type-2'),
  'c-slider-fill-accent': s('ui-surface-accent'),
  'c-slider-thumb': s('ui-type-1'),
  'c-slider-thumb-halo': s('ui-surface-1'),
  'c-slider-thumb-disable': s('ui-type-4'),
  'c-slider-label': s('ui-type-3'),
  'c-slider-label-focus': s('ui-type-1'),
  'c-slider-label-disable': s('ui-type-4'),
  'c-slider-track-disable': s('ui-surface-2'),

  // ── Menu / DropdownMenu / Popover (v2 dropdown-menu, popover) ─────────────
  'c-menu-surface': s('ui-surface-2'),
  'c-menu-edge': s('ui-edge-5'),
  'c-menu-item-type': s('ui-type-2'),
  'c-menu-item-type-hover': s('ui-type-1'),
  'c-menu-item-type-selected': s('ui-type-1'),
  'c-menu-item-type-disable': s('ui-type-accent--default--disable'),
  'c-menu-item-icon': s('ui-type-2'),
  'c-menu-item-icon-hover': s('ui-type-1'),
  'c-menu-item-icon-disable': s('ui-edge-4'),
  'c-menu-item-surface-hover': s('ui-surface-transparent--overlay3'),
  'c-menu-item-meta': s('ui-type-3'),
  'c-menu-item-type-negative': s('ui-type-accent--default--error'),
  'c-menu-heading-type': s('ui-type-3'),
  'c-menu-divider': s('ui-surface-transparent--overlay3'),

  // ── Dialog / Modal (v2 modal) ─────────────────────────────────────────────
  'c-dialog-surface': s('ui-surface-1'),
  'c-dialog-surface-wide': s('ui-surface-dialog'),
  'c-dialog-edge': s('ui-surface-transparent--overlay3'),
  'c-dialog-scrim': s('ui-surface-transparent--overlay0'),
  'c-dialog-title-type': s('ui-type-0'),
  'c-dialog-body-type': s('ui-type-2'),

  // ── Tooltip / Toast (inverse) — v2 tooltip-v2, toast ──────────────────────
  'c-tooltip-surface': s('ui-surface-2--inverse'),
  'c-tooltip-type': s('ui-type-1--inverse'),
  'c-toast-surface': s('ui-surface-0--inverse'),
  'c-toast-type': s('ui-type-1--inverse'),
  'c-toast-icon-info': s('ui-type-2--inverse'),
  'c-toast-icon-success': s('ui-type-accent--default--success'),
  'c-toast-icon-error': s('ui-type-accent--default--error'),
  'c-toast-icon-warning': s('ui-type-accent--default--warning'),
  'c-toast-action-type': s('ui-type-accent--inverse'),
  'c-toast-close': s('ui-type-2--inverse'),

  // ── Tabs (v2 tabs: fill · bottomStroke) — SegmentedTabs ───────────────────
  'c-tabs-track': s('ui-surface-0'),
  'c-tabs-item-type': s('ui-type-3'),
  'c-tabs-item-type-hover': s('ui-type-2'),
  'c-tabs-item-type-selected': s('ui-type-1'),
  'c-tabs-item-type-disable': s('ui-type-4'),
  'c-tabs-item-surface-hover': s('ui-surface-2'),
  'c-tabs-item-surface-selected': s('ui-surface-3'),
  'c-tabs-item-edge-focus': s('ui-edge-accent--default--focus'),
  'c-tabs-divider': s('ui-surface-transparent--overlay3'),
  'c-tabs-indicator': s('ui-edge-1'),
  'c-tabs-count-surface': s('ui-surface-3'),
  'c-tabs-count-type': s('ui-type-3'),
  'c-tabs-count-surface-selected': s('ui-surface-1--inverse'),
  'c-tabs-count-type-selected': s('ui-type-1--inverse'),

  // ── Chip / FilterButton (v2 chip) ─────────────────────────────────────────
  'c-filter-surface': s('ui-surface-2'),
  'c-filter-type': s('ui-type-2'),
  'c-filter-edge-hover': s('ui-edge-5'),
  'c-filter-surface-hover': s('ui-surface-clear--default--hover'),
  'c-filter-surface-active': s('ui-surface-2'),
  'c-filter-edge-active': s('ui-edge-3'),
  'c-filter-type-active': s('ui-type-1'),
  'c-filter-type-disable': s('ui-type-4'),
  'c-filter-badge-surface': s('ui-type-0'),
  'c-filter-badge-type': s('ui-type-0--inverse'),

  // ── Rating chip ───────────────────────────────────────────────────────────
  'c-rating-star-on': s('ui-type-white'),
  'c-rating-star-off': s('ui-surface-transparent--overlay1'),
  'c-rating-surface-0': s('ui-rating-0'),
  'c-rating-surface-1': s('ui-rating-1'),
  'c-rating-surface-2': s('ui-rating-2'),
  'c-rating-surface-3': s('ui-rating-3'),
  'c-rating-surface-4': s('ui-rating-4'),
  'c-rating-surface-5': s('ui-rating-5'),

  // ── Tag (v2 tag: variant × backgroundStyle × backgroundOpacity) ───────────
  // filled (default): translucent dark pill; type follows the variant.
  'c-tag-filled-surface': s('ui-surface-transparent--tag'),
  'c-tag-neutral-type': s('ui-type-1'),
  'c-tag-success-type': s('ui-type-accent--default--success'),
  'c-tag-warning-type': s('ui-type-accent--default--warning'),
  'c-tag-info-type': s('ui-type-accent'),
  'c-tag-error-type': s('ui-type-accent--default--error'),
  // filled + soft: tinted fill + tinted edge
  'c-tag-neutral-soft-surface': s('ui-surface-transparent--neutral'),
  'c-tag-neutral-soft-edge': s('ui-surface-transparent--unrated'),
  'c-tag-success-soft-surface': s('ui-surface-transparent--input--success'),
  'c-tag-success-soft-edge': s('ui-surface-transparent--selected'),
  'c-tag-warning-soft-surface': s('ui-surface-transparent--warning'),
  'c-tag-warning-soft-edge': s('ui-surface-transparent--warning'),
  'c-tag-info-soft-surface': s('ui-surface-transparent--info'),
  'c-tag-info-soft-edge': s('ui-surface-transparent--highlights'),
  'c-tag-error-soft-surface': s('ui-surface-transparent--input--error'),
  'c-tag-error-soft-edge': s('ui-surface-transparent--blurred'),
  // color: solid status fill
  'c-tag-neutral-color-surface': s('ui-surface-2'),
  'c-tag-neutral-color-type': s('ui-type-2'),
  'c-tag-success-color-surface': s('ui-surface-selected'),
  'c-tag-warning-color-surface': s('ui-surface-warning'),
  'c-tag-info-color-surface': s('ui-surface-accent'),
  'c-tag-error-color-surface': s('ui-surface-negative'),
  'c-tag-color-type': s('ui-type-white'),
  'c-tag-warning-color-type': s('ui-type-on-warning'),
  // brand (prototype extension): gradient endpoints
  'c-tag-brand-start': s('ui-brand-gradient-start'),
  'c-tag-brand-end': s('ui-brand-gradient-end'),
  'c-tag-brand-type': s('ui-type-white'),

  // ── Key (v2 key: default · inverted) — Kbd ────────────────────────────────
  'c-key-surface': s('ui-surface-2'),
  'c-key-edge': s('ui-edge-6'),
  'c-key-type': s('ui-type-1'),
  'c-key-inverted-surface': s('ui-surface-1--inverse'),
  'c-key-inverted-edge': s('ui-edge-6-inverse'),
  'c-key-inverted-type': s('ui-type-1--inverse'),

  // ── AlertBanner (v2 alert-banner) — Banner ────────────────────────────────
  'c-banner-neutral-surface': s('ui-surface-transparent--neutral'),
  'c-banner-neutral-edge': s('ui-edge-3'),
  'c-banner-neutral-icon': s('ui-type-2'),
  'c-banner-success-surface': s('ui-surface-transparent--input--success'),
  'c-banner-success-edge': s('ui-edge-accent--selected'),
  'c-banner-success-icon': s('ui-type-accent--default--success'),
  'c-banner-info-surface': s('ui-surface-transparent--info'),
  'c-banner-info-edge': s('ui-edge-accent--highlights'),
  'c-banner-info-icon': s('ui-type-accent'),
  'c-banner-warning-surface': s('ui-surface-transparent--warning'),
  'c-banner-warning-edge': s('ui-edge-5'),
  'c-banner-warning-icon': s('ui-type-accent--default--warning'),
  'c-banner-error-surface': s('ui-surface-transparent--input--error'),
  'c-banner-error-edge': s('ui-edge-accent--blurred'),
  'c-banner-error-icon': s('ui-type-accent--default--error'),
  'c-banner-type': s('ui-type-1'),
  'c-banner-body-type': s('ui-type-1'),

  // ── Progress (v2 progress-bar: default · inProgress · completed · success · error) ──
  'c-progress-track': s('ui-surface-3'),
  'c-progress-fill': s('ui-surface-primary'),
  'c-progress-fill-success': s('ui-surface-selected'),
  'c-progress-fill-error': s('ui-surface-blurred'),
  'c-progress-meta-type': s('ui-type-2'),
  'c-spinner': s('ui-type-1'),
  'c-spinner-track': s('ui-surface-3'),

  // ── Photo tile (grid, import grid, filmstrip) ─────────────────────────────
  'c-tile-surface': s('ui-surface-clear'),
  'c-tile-surface-hover': s('ui-surface-transparent--overlay2'),
  'c-tile-surface-selected': s('ui-surface-transparent--overlay3'),
  'c-tile-edge': s('ui-surface-transparent--overlay2'),
  'c-tile-ring-current': s('ui-edge-2'),
  'c-tile-ring-selected': s('ui-edge-4'),
  'c-tile-name-type': s('ui-type-2'),

  // ── Selectable card ───────────────────────────────────────────────────────
  'c-card-surface': s('ui-surface-2'),
  'c-card-surface-hover': s('ui-surface-transparent--overlay3'),
  'c-card-surface-selected': s('ui-surface-transparent--overlay3'),
  'c-card-edge': s('ui-edge-6'),
  'c-card-edge-selected': s('ui-edge-2'),
  'c-card-icon': s('ui-type-1'),
  'c-card-title': s('ui-type-0'),
  'c-card-body': s('ui-type-2'),
  'c-card-type-disable': s('ui-type-4'),

  // ── Gallery card (prototype extension) ────────────────────────────────────
  'c-gallery-card-surface': s('ui-surface-3'),
  'c-gallery-card-edge': s('ui-edge-6'),
  'c-gallery-card-thumb-surface': s('ui-surface-transparent--overlay2'),
  'c-gallery-card-thumb-icon': s('ui-type-3'),
  'c-gallery-card-chip-surface': s('ui-surface-transparent--tag'),
  'c-gallery-card-chip-type': s('ui-type-white'),
  'c-gallery-card-title': s('ui-type-0'),
  'c-gallery-card-body': s('ui-type-2'),

  // ── Empty state ───────────────────────────────────────────────────────────
  'c-empty-icon': s('ui-type-3'),
  'c-empty-title': s('ui-type-1'),
  'c-empty-body': s('ui-type-3'),

  // ── Text / Typography colours (v2 TypographyColor) ───────────────────────
  'c-text-full': s('ui-type-0'),
  'c-text-primary': s('ui-type-1'),
  'c-text-secondary': s('ui-type-2'),
  'c-text-tertiary': s('ui-type-3'),
  'c-text-quaternary': s('ui-type-4'),
  'c-text-disabled': s('ui-type-accent--default--disable'),
  'c-text-white': s('ui-type-white'),
  'c-text-accent': s('ui-type-accent'),
  'c-text-accent-inverse': s('ui-type-accent--inverse'),
  'c-text-error': s('ui-type-accent--default--error'),
  'c-text-success': s('ui-type-accent--default--success'),
  'c-text-warning': s('ui-type-accent--default--warning'),
  'c-text-full-inverse': s('ui-type-0--inverse'),
  'c-text-primary-inverse': s('ui-type-1--inverse'),
  'c-text-secondary-inverse': s('ui-type-2--inverse'),
  'c-text-tertiary-inverse': s('ui-type-3--inverse'),

  // ── Workspace chrome ──────────────────────────────────────────────────────
  'c-appbar-surface': s('ui-surface-1'),
  'c-panel-surface': s('ui-surface-canvas'),
  'c-panel-section-title': s('ui-type-1'),
  'c-rail-surface': s('ui-surface-1'),
  'c-canvas-surface': s('ui-surface-canvas'),
  'c-divider': s('ui-edge-6'),

  // ── Sizes (L0) ────────────────────────────────────────────────────────────
} satisfies Record<string, Ref>;

export type ComponentToken = keyof typeof l1Components;
export type ComponentTokenRef = Ref;

/**
 * Theme mapping (handover.md §5, mirrored: dark is this prototype's base theme).
 * Only the component decisions whose L1 target must CHANGE in a theme. Everything else
 * already follows the theme through its L1 token.
 */
export const l1ComponentThemeOverrides: Record<ThemeMode, Partial<Record<ComponentToken, Ref>>> = {
  dark: {},
  light: {
    // Store V3: menus, popovers and fields are white cards on the grey page.
    'c-menu-surface': s('ui-surface-1'),
    'c-menu-edge': s('ui-edge-6'),
    'c-input-surface': s('ui-surface-1'),
    'c-input-edge': s('ui-edge-4'),
    'c-key-surface': s('ui-surface-1'),
    // Fill tabs: white thumb on a grey track (surface-3 would vanish into surface-0's neighbours).
    'c-tabs-track': s('ui-surface-3'),
    'c-tabs-item-surface-selected': s('ui-surface-1'),
    'c-tabs-item-surface-hover': s('ui-surface-2'),
    // The translucent dark tag pill is for photos; on light surfaces use a solid grey pill.
    'c-tag-filled-surface': s('ui-surface-3'),
    // Rail / app bar sit on surface-1 (white) in light, so the canvas reads as the recessed area.
    'c-panel-surface': s('ui-surface-1'),
  },
};

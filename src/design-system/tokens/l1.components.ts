/**
 * L1 — Component tokens.
 *
 * One token per visual decision of a design-system component
 * (e.g. "Button Primary Surface"). Each value points at an L1 semantic token
 * (or, for sizes, an L0 primitive). Components read ONLY these tokens for
 * colour, so re-skinning a component never touches its code.
 *
 * Naming: c-{component}-{variant?}-{part}-{state?}
 *   part  → surface | type | edge | icon | track | thumb | fill
 *   state → hover | active | disable | selected | focus
 */
import type { L0Token } from './l0';
import type { L1Token } from './l1.semantic';

type Ref = { l1: L1Token } | { l0: L0Token } | string;
const s = (l1: L1Token): Ref => ({ l1 });
const p = (l0: L0Token): Ref => ({ l0 });

export const l1Components = {
  // ── Button ────────────────────────────────────────────────────────────
  'c-button-primary-surface': s('ui-surface-primary'),
  'c-button-primary-surface-hover': s('ui-surface-primary--default--hover'),
  'c-button-primary-surface-active': s('ui-surface-primary--default--active'),
  'c-button-primary-surface-disable': s('ui-surface-primary--default--disable'),
  'c-button-primary-type': s('ui-type-white'),
  'c-button-secondary-surface': s('ui-surface-secondary'),
  'c-button-secondary-surface-hover': s('ui-surface-secondary--default--hover'),
  'c-button-secondary-surface-active': s('ui-surface-secondary--default--active'),
  'c-button-secondary-surface-disable': s('ui-surface-secondary--default--disable'),
  'c-button-secondary-type': s('ui-type-1'),
  'c-button-ghost-surface': s('ui-surface-tertiary'),
  'c-button-ghost-surface-hover': s('ui-surface-tertiary--default--hover'),
  'c-button-ghost-surface-active': s('ui-surface-tertiary--default--active'),
  'c-button-ghost-type': s('ui-type-2'),
  'c-button-ghost-type-hover': s('ui-type-1'),
  'c-button-negative-surface': s('ui-surface-negative'),
  'c-button-negative-surface-hover': s('ui-surface-negative--default--hover'),
  'c-button-negative-type': s('ui-type-white'),
  'c-button-type-disable': s('ui-type-3'),
  'c-button-edge-focus': s('ui-edge-accent--default--focus'),
  'c-button-radius': p('ui-rounded-lg'),

  // ── Icon button ───────────────────────────────────────────────────────
  'c-icon-button-icon': s('ui-type-2'),
  'c-icon-button-icon-hover': s('ui-type-1'),
  'c-icon-button-surface-hover': s('ui-surface-transparent--overlay2'),
  'c-icon-button-surface-selected': s('ui-surface-3'),
  'c-icon-button-edge-selected': s('ui-edge-4'),
  'c-icon-button-icon-selected': s('ui-type-0'),

  // ── Inputs (TextField, Select) ────────────────────────────────────────
  'c-input-surface': s('ui-surface-2'),
  'c-input-edge': s('ui-edge-6'),
  'c-input-edge-hover': s('ui-edge-5'),
  'c-input-edge-focus': s('ui-edge-accent--default--focus'),
  'c-input-type': s('ui-type-0'),
  'c-input-type-placeholder': s('ui-type-3'),
  'c-input-label': s('ui-type-2'),
  'c-input-underline': s('ui-edge-5'),

  // ── Checkbox / Switch ─────────────────────────────────────────────────
  'c-checkbox-edge': s('ui-edge-4'),
  'c-checkbox-surface-selected': s('ui-surface-primary'),
  'c-checkbox-icon-selected': s('ui-type-white'),
  'c-switch-track': s('ui-surface-3'),
  'c-switch-track-selected': s('ui-surface-primary'),
  'c-switch-thumb': s('ui-type-white'),

  // ── Slider ────────────────────────────────────────────────────────────
  'c-slider-track': s('ui-surface-3'),
  'c-slider-fill': s('ui-type-2'),
  'c-slider-fill-accent': s('ui-surface-primary'),
  'c-slider-thumb': s('ui-type-1'),
  'c-slider-thumb-halo': s('ui-surface-1'),
  'c-slider-label': s('ui-type-3'),
  'c-slider-label-focus': s('ui-type-1'),

  // ── Menu / Popover ────────────────────────────────────────────────────
  'c-menu-surface': s('ui-surface-2'),
  'c-menu-edge': s('ui-edge-5'),
  'c-menu-item-type': s('ui-type-1'),
  'c-menu-item-surface-hover': s('ui-surface-transparent--overlay3'),
  'c-menu-item-type-negative': s('ui-type-accent--default--error'),
  'c-menu-heading-type': s('ui-type-3'),
  'c-menu-divider': s('ui-edge-6'),

  // ── Dialog ────────────────────────────────────────────────────────────
  'c-dialog-surface': s('ui-surface-1'),
  'c-dialog-surface-wide': s('ui-surface-dialog'),
  'c-dialog-edge': s('ui-surface-transparent--overlay3'),
  'c-dialog-scrim': s('ui-surface-overlay-scrim'),
  'c-dialog-title-type': s('ui-type-0'),
  'c-dialog-body-type': s('ui-type-2'),

  // ── Tooltip / Toast (inverse) ─────────────────────────────────────────
  'c-tooltip-surface': s('ui-surface-2--inverse'),
  'c-tooltip-type': s('ui-type-0--inverse'),
  'c-toast-surface': s('ui-surface-2--inverse'),
  'c-toast-type': s('ui-type-0--inverse'),
  'c-toast-action-type': s('ui-surface-primary'),

  // ── Segmented tabs (CULL / EDIT & RETOUCH, view switch) ───────────────
  'c-tabs-track': s('ui-surface-0'),
  'c-tabs-item-type': s('ui-type-2'),
  'c-tabs-item-type-selected': s('ui-type-0'),
  'c-tabs-item-surface-selected': s('ui-surface-3'),

  // ── Filter button / chip ──────────────────────────────────────────────
  'c-filter-type': s('ui-type-2'),
  'c-filter-surface-active': s('ui-surface-3'),
  'c-filter-edge-active': s('ui-edge-5'),
  'c-filter-type-active': s('ui-type-0'),
  'c-filter-badge-surface': s('ui-type-0'),
  'c-filter-badge-type': s('ui-type-0--inverse'),

  // ── Rating chip ───────────────────────────────────────────────────────
  'c-rating-star-on': s('ui-type-white'),
  'c-rating-star-off': s('ui-surface-transparent--overlay1'),
  'c-rating-surface-0': s('ui-rating-0'),
  'c-rating-surface-1': s('ui-rating-1'),
  'c-rating-surface-2': s('ui-rating-2'),
  'c-rating-surface-3': s('ui-rating-3'),
  'c-rating-surface-4': s('ui-rating-4'),
  'c-rating-surface-5': s('ui-rating-5'),

  // ── Tag / Badge ───────────────────────────────────────────────────────
  'c-tag-surface': s('ui-surface-3'),
  'c-tag-type': s('ui-type-1'),
  'c-tag-success-surface': s('ui-surface-selected'),
  'c-tag-info-surface': s('ui-surface-primary'),
  'c-tag-warning-surface': s('ui-surface-warning'),
  'c-tag-count-surface': s('ui-surface-transparent--overlay0'),

  // ── Photo tile (grid, import grid, filmstrip) ─────────────────────────
  'c-tile-surface': s('ui-surface-tertiary'),
  'c-tile-surface-hover': s('ui-surface-transparent--overlay2'),
  'c-tile-surface-selected': s('ui-surface-transparent--overlay3'),
  'c-tile-edge': s('ui-surface-transparent--overlay2'),
  'c-tile-ring-current': s('ui-edge-2'),
  'c-tile-ring-selected': s('ui-edge-4'),
  'c-tile-name-type': s('ui-type-2'),

  // ── Workspace chrome ──────────────────────────────────────────────────
  'c-appbar-surface': s('ui-surface-1'),
  'c-panel-surface': s('ui-surface-canvas'),
  'c-panel-section-title': s('ui-type-1'),
  'c-rail-surface': s('ui-surface-1'),
  'c-canvas-surface': s('ui-surface-canvas'),
  'c-divider': s('ui-edge-6'),

  // ── Progress ──────────────────────────────────────────────────────────
  'c-progress-track': s('ui-surface-3'),
  'c-progress-fill': s('ui-surface-primary'),
  'c-spinner': s('ui-type-1'),

  // ── Banner ────────────────────────────────────────────────────────────
  'c-banner-info-surface': s('ui-surface-info'),
  'c-banner-info-edge': s('ui-surface-primary'),
  'c-banner-type': s('ui-type-1'),
} satisfies Record<string, Ref>;

export type ComponentToken = keyof typeof l1Components;
export type ComponentTokenRef = Ref;

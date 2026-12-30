/**
 * L1 — Semantic tokens.
 *
 * Named by purpose, not value (Surface 0–3, Type 0–4, Edge 0–6 …).
 * Every value is a reference to an L0 primitive (`{ ref: 'ui-color-…' }`) or,
 * where no primitive exists, a literal (only alpha overlays).
 *
 * Two themes share the same keys:
 *   dark  — the Aftershoot desktop app (default for this prototype)
 *   light — Gallery / client views
 *
 * Rule: UI code never reads L0 directly for surfaces, text or borders.
 * It reads L1 semantic tokens, or (inside a DS component) L1 component tokens.
 */
import type { L0Token } from './l0';

export type TokenValue = { ref: L0Token } | string;
const r = (ref: L0Token): TokenValue => ({ ref });

const shared = {
  // Accent text that is identical in both themes
  'ui-type-white': r('ui-color-grey-0'),
  'ui-type-accent': r('ui-color-blue-500'),
  'ui-type-accent--default--error': r('ui-color-red-500'),
  'ui-type-accent--default--success': r('ui-color-green-600'),
  'ui-type-accent--default--warning': r('ui-color-yellow-500'),
  'ui-edge-accent--default--focus': r('ui-color-blue-350'),

  // Primary / negative surfaces
  'ui-surface-primary': r('ui-color-blue-600'),
  'ui-surface-primary--default--hover': r('ui-color-blue-500'),
  'ui-surface-primary--default--active': r('ui-color-blue-700'),
  'ui-surface-negative': r('ui-color-red-600'),
  'ui-surface-negative--default--hover': r('ui-color-red-500'),
  'ui-surface-negative--default--active': r('ui-color-red-700'),
  'ui-surface-negative--default--disable': r('ui-color-red-800'),
  'ui-surface-overlay-scrim': 'rgba(17 17 17 / 0.85)',

  // Status
  'ui-surface-selected': r('ui-color-green-700'),
  'ui-surface-info': r('ui-color-blue-975'),
  'ui-surface-warning': r('ui-color-amber-500'),

  // Rating / colour-label scale (5★ green … 1★ purple, unrated)
  'ui-rating-5': r('ui-color-green-700'),
  'ui-rating-4': r('ui-color-blue-600'),
  'ui-rating-3': r('ui-color-amber-600'),
  'ui-rating-2': r('ui-color-red-600'),
  'ui-rating-1': r('ui-color-purple-600'),

  // Brand gradient endpoints (One Click label, Founders badge)
  'ui-brand-gradient-start': r('ui-color-orange-400'),
  'ui-brand-gradient-end': r('ui-color-pink-500'),
} satisfies Record<string, TokenValue>;

export const l1Dark = {
  ...shared,
  // TEXT
  'ui-type-0': r('ui-color-grey-0'),
  'ui-type-1': r('ui-color-grey-200'),
  'ui-type-2': r('ui-color-grey-350'),
  'ui-type-3': r('ui-color-grey-500'),
  'ui-type-4': r('ui-color-grey-700'),
  'ui-type-accent--default--disable': r('ui-color-grey-700'),
  'ui-type-0--inverse': r('ui-color-grey-900'),
  'ui-type-1--inverse': r('ui-color-grey-700'),
  'ui-type-2--inverse': r('ui-color-grey-550'),

  // SURFACES
  'ui-surface-0': r('ui-color-grey-950'),
  'ui-surface-1': r('ui-color-grey-875'),
  'ui-surface-2': r('ui-color-grey-850'),
  'ui-surface-3': r('ui-color-grey-800'),
  'ui-surface-canvas': r('ui-color-grey-925'),
  'ui-surface-dialog': r('ui-color-grey-950'),
  'ui-surface-primary--default--disable': r('ui-color-blue-975'),
  'ui-surface-secondary': r('ui-color-grey-800'),
  'ui-surface-secondary--default--hover': r('ui-color-grey-700'),
  'ui-surface-secondary--default--active': r('ui-color-grey-925'),
  'ui-surface-secondary--default--disable': r('ui-color-grey-825'),
  'ui-surface-tertiary': 'transparent',
  'ui-surface-tertiary--default--hover': 'rgba(226 226 226 / 0.05)',
  'ui-surface-tertiary--default--active': 'rgba(226 226 226 / 0.1)',
  'ui-surface-0--inverse': r('ui-color-grey-50'),
  'ui-surface-1--inverse': r('ui-color-grey-0'),
  'ui-surface-2--inverse': r('ui-color-grey-75'),
  'ui-rating-0': r('ui-color-grey-800'),

  // BORDERS
  'ui-edge-0': r('ui-color-grey-0'),
  'ui-edge-1': r('ui-color-grey-200'),
  'ui-edge-2': r('ui-color-grey-350'),
  'ui-edge-3': r('ui-color-grey-500'),
  'ui-edge-4': r('ui-color-grey-600'),
  'ui-edge-5': r('ui-color-grey-700'),
  'ui-edge-6': r('ui-color-grey-800'),

  // OVERLAYS
  'ui-surface-transparent--overlay0': r('ui-color-grey-950-alpha-85'),
  'ui-surface-transparent--overlay1': r('ui-color-grey-0-alpha-35'),
  'ui-surface-transparent--overlay2': r('ui-color-grey-200-alpha-5'),
  'ui-surface-transparent--overlay3': r('ui-color-grey-200-alpha-10'),
  'ui-surface-transparent--overlay4': r('ui-color-grey-200-alpha-20'),
} satisfies Record<string, TokenValue>;

export type L1Token = keyof typeof l1Dark;

export const l1Light: Record<L1Token, TokenValue> = {
  ...shared,
  'ui-type-0': r('ui-color-grey-900'),
  'ui-type-1': r('ui-color-grey-700'),
  'ui-type-2': r('ui-color-grey-550'),
  'ui-type-3': r('ui-color-grey-450'),
  'ui-type-4': r('ui-color-grey-300'),
  'ui-type-accent--default--disable': r('ui-color-grey-300'),
  'ui-type-0--inverse': r('ui-color-grey-0'),
  'ui-type-1--inverse': r('ui-color-grey-200'),
  'ui-type-2--inverse': r('ui-color-grey-350'),

  'ui-surface-0': r('ui-color-grey-50'),
  'ui-surface-1': r('ui-color-grey-0'),
  'ui-surface-2': r('ui-color-grey-75'),
  'ui-surface-3': r('ui-color-grey-150'),
  'ui-surface-canvas': r('ui-color-grey-100'),
  'ui-surface-dialog': r('ui-color-grey-0'),
  'ui-surface-primary--default--disable': r('ui-color-blue-200'),
  'ui-surface-secondary': r('ui-color-grey-150'),
  'ui-surface-secondary--default--hover': r('ui-color-grey-200'),
  'ui-surface-secondary--default--active': r('ui-color-grey-250'),
  'ui-surface-secondary--default--disable': r('ui-color-grey-150'),
  'ui-surface-tertiary': 'transparent',
  'ui-surface-tertiary--default--hover': r('ui-color-grey-950-alpha-5'),
  'ui-surface-tertiary--default--active': r('ui-color-grey-950-alpha-10'),
  'ui-surface-0--inverse': r('ui-color-grey-950'),
  'ui-surface-1--inverse': r('ui-color-grey-1000'),
  'ui-surface-2--inverse': r('ui-color-grey-850'),
  'ui-rating-0': r('ui-color-grey-250'),

  'ui-edge-0': r('ui-color-grey-1000'),
  'ui-edge-1': r('ui-color-grey-825'),
  'ui-edge-2': r('ui-color-grey-700'),
  'ui-edge-3': r('ui-color-grey-500'),
  'ui-edge-4': r('ui-color-grey-250'),
  'ui-edge-5': r('ui-color-grey-200'),
  'ui-edge-6': r('ui-color-grey-150'),

  'ui-surface-transparent--overlay0': r('ui-color-grey-950-alpha-85'),
  'ui-surface-transparent--overlay1': r('ui-color-grey-950-alpha-35'),
  'ui-surface-transparent--overlay2': r('ui-color-grey-950-alpha-5'),
  'ui-surface-transparent--overlay3': r('ui-color-grey-950-alpha-10'),
  'ui-surface-transparent--overlay4': r('ui-color-grey-950-alpha-20'),
};

export type ThemeMode = 'dark' | 'light';
export const l1Themes: Record<ThemeMode, Record<L1Token, TokenValue>> = {
  dark: l1Dark,
  light: l1Light,
};

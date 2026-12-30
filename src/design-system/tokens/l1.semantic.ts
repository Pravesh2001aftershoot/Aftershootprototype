/**
 * L1 — Semantic tokens.
 *
 * Named by purpose, not value (Surface 0–4, Type 0–4, Edge 0–7, accent/status families …).
 * Every value is a reference to an L0 primitive (`{ ref: 'ui-color-…' }`). The only
 * literal allowed is `transparent`.
 *
 * Two themes share exactly the same keys (TypeScript enforces it):
 *   dark  — Aftershoot Design System v2 (`:root[data-theme=dark]` in the v2 Storybook).
 *           The desktop app, default for this prototype.
 *   light — Store V3 light palette (handover.md §3): grey-50 page, white cards,
 *           grey-900 primary, -700/-600 status text, -50 status fills.
 *
 * Numbers run strong → subtle: `type-0` / `edge-0` are the strongest.
 * Surfaces run base → raised: `surface-0` is the page, `surface-3` the deepest hover.
 *
 * Rule: UI code never reads L0 directly for surfaces, text or borders. It reads these
 * tokens, or (inside a DS component) L1 component tokens.
 */
import type { L0Token } from './l0';

export type TokenValue = { ref: L0Token } | string;
const r = (ref: L0Token): TokenValue => ({ ref });

/** Identical in every theme: photo-status colours, rating labels, scrims, brand gradient. */
const statics = {
  'ui-type-white': r('ui-color-grey-0'),
  'ui-surface-transparent--overlay0': r('ui-color-transparent-grey-950-85'),
  'ui-surface-overlay-scrim': r('ui-color-transparent-grey-950-85'),

  // Culling status (photo badges / rings) — v2
  'ui-surface-closedeyes': r('ui-color-violet-500'),
  'ui-surface-blurred': r('ui-color-red-500'),
  'ui-surface-duplicates': r('ui-color-yellow-600'),
  'ui-surface-selected': r('ui-color-green-700'),
  'ui-surface-highlights': r('ui-color-blue-550'),
  'ui-surface-unrated': r('ui-color-grey-600'),
  'ui-surface-transparent--highlights': r('ui-color-transparent-blue-600-40'),
  'ui-surface-transparent--blurred': r('ui-color-transparent-red-500-40'),
  'ui-surface-transparent--closedeyes': r('ui-color-transparent-violet-500-40'),
  'ui-surface-transparent--selected': r('ui-color-transparent-green-700-40'),
  'ui-surface-transparent--unrated': r('ui-color-transparent-grey-500-40'),
  'ui-surface-transparent--warning': r('ui-color-transparent-yellow-600-40'),
  'ui-surface-transparent--input--error': r('ui-color-transparent-red-600-10'),
  'ui-surface-transparent--input--success': r('ui-color-transparent-green-700-12'),
  'ui-surface-transparent--info': r('ui-color-transparent-blue-550-12'),
  'ui-surface-transparent--neutral': r('ui-color-transparent-grey-600-12'),
  'ui-surface-transparent--tag': r('ui-color-transparent-grey-950-40'),
  'ui-surface-warning': r('ui-color-amber-500'),
  /** Text on the amber warning fill (white fails contrast there). Prototype extension. */
  'ui-type-on-warning': r('ui-color-grey-950'),

  // Rating / colour-label scale (5★ green … 1★ purple) — prototype extension
  'ui-rating-5': r('ui-color-green-700'),
  'ui-rating-4': r('ui-color-blue-600'),
  'ui-rating-3': r('ui-color-amber-600'),
  'ui-rating-2': r('ui-color-red-600'),
  'ui-rating-1': r('ui-color-purple-600'),

  // Brand gradient endpoints (One Click label, Founders badge) — prototype extension
  'ui-brand-gradient-start': r('ui-color-orange-400'),
  'ui-brand-gradient-end': r('ui-color-pink-500'),
} satisfies Record<string, TokenValue>;

export const l1Dark = {
  ...statics,
  // ── TYPE ────────────────────────────────────────────────────────────────
  'ui-type-0': r('ui-color-grey-0'),
  'ui-type-1': r('ui-color-grey-200'),
  'ui-type-2': r('ui-color-grey-350'),
  'ui-type-3': r('ui-color-grey-450'), // AA: was grey-500 (v2)
  'ui-type-4': r('ui-color-grey-700'),
  'ui-type-accent': r('ui-color-blue-500'),
  'ui-type-accent--inverse': r('ui-color-grey-1000'),
  'ui-type-accent--default--disable': r('ui-color-grey-700'),
  'ui-type-accent--default--error': r('ui-color-red-400'), // AA: was red-500 (v2)
  'ui-type-accent--default--success': r('ui-color-green-600'),
  'ui-type-accent--default--warning': r('ui-color-yellow-500'),
  'ui-type-0--inverse': r('ui-color-grey-900'),
  'ui-type-1--inverse': r('ui-color-grey-700'),
  'ui-type-2--inverse': r('ui-color-grey-650'), // AA: was grey-550
  'ui-type-3--inverse': r('ui-color-grey-600'), // AA: was grey-450
  'ui-type-4--inverse': r('ui-color-grey-300'),

  // ── EDGE ────────────────────────────────────────────────────────────────
  'ui-edge-0': r('ui-color-grey-0'),
  'ui-edge-1': r('ui-color-grey-200'),
  'ui-edge-2': r('ui-color-grey-350'),
  'ui-edge-3': r('ui-color-grey-500'),
  'ui-edge-4': r('ui-color-grey-600'),
  'ui-edge-5': r('ui-color-grey-700'),
  'ui-edge-6': r('ui-color-grey-800'),
  'ui-edge-7': r('ui-color-grey-850'),
  'ui-edge-6--default--disable': r('ui-color-grey-800'),
  'ui-edge-accent': r('ui-color-blue-600'),
  'ui-edge-accent--default--focus': r('ui-color-blue-350'),
  'ui-edge-accent--blurred': r('ui-color-red-500'),
  'ui-edge-accent--closedeyes': r('ui-color-violet-500'),
  'ui-edge-accent--duplicates': r('ui-color-yellow-500'),
  'ui-edge-accent--highlights': r('ui-color-blue-550'),
  'ui-edge-accent--selected': r('ui-color-green-600'),
  'ui-edge-accent--unrated': r('ui-color-grey-550'),
  'ui-edge-error': r('ui-color-red-500'),
  'ui-edge-success': r('ui-color-green-600'),
  'ui-edge-warning': r('ui-color-yellow-500'),
  'ui-edge-soft-selection': r('ui-color-green-600'),
  'ui-edge-0-inverse': r('ui-color-grey-1000'),
  'ui-edge-1-inverse': r('ui-color-grey-825'),
  'ui-edge-2-inverse': r('ui-color-grey-700'),
  'ui-edge-3-inverse': r('ui-color-grey-500'),
  'ui-edge-4-inverse': r('ui-color-grey-600'),
  'ui-edge-5-inverse': r('ui-color-grey-200'),
  'ui-edge-6-inverse': r('ui-color-grey-150'),
  'ui-edge-6--inverse--disable': r('ui-color-blue-100'),

  // ── SURFACE ─────────────────────────────────────────────────────────────
  'ui-surface-0': r('ui-color-grey-950'),
  'ui-surface-1': r('ui-color-grey-875'),
  'ui-surface-2': r('ui-color-grey-850'),
  'ui-surface-3': r('ui-color-grey-800'),
  'ui-surface-4': r('ui-color-grey-900'),
  'ui-surface-canvas': r('ui-color-grey-925'),
  'ui-surface-dialog': r('ui-color-grey-950'),
  'ui-surface-info': r('ui-color-blue-975'),
  'ui-surface-0--inverse': r('ui-color-grey-50'),
  'ui-surface-1--inverse': r('ui-color-grey-0'),
  'ui-surface-2--inverse': r('ui-color-grey-75'),
  'ui-surface-3--inverse': r('ui-color-grey-150'),
  'ui-surface-error-1': r('ui-color-red-800'),
  'ui-surface-warning-1': r('ui-color-yellow-700'),
  'ui-surface-info-1': r('ui-color-blue-800'),
  'ui-surface-success-1': r('ui-color-green-800'),
  'ui-rating-0': r('ui-color-grey-800'),

  // Accent (checkbox, switch, progress, selection)
  'ui-surface-accent': r('ui-color-blue-600'),
  'ui-surface-accent--default--hover': r('ui-color-blue-500'),
  'ui-surface-accent--default--focus': r('ui-color-blue-600'),
  'ui-surface-accent--default--active': r('ui-color-blue-700'),
  'ui-surface-accent--default--disable': r('ui-color-blue-975'),
  'ui-surface-accent--inverse--disable': r('ui-color-blue-200'),

  // Primary (primary button)
  'ui-surface-primary': r('ui-color-blue-600'),
  'ui-surface-primary--default--hover': r('ui-color-blue-500'),
  'ui-surface-primary--default--focus': r('ui-color-blue-600'),
  'ui-surface-primary--default--active': r('ui-color-blue-700'),
  'ui-surface-primary--default--disable': r('ui-color-blue-975'),
  'ui-surface-primary--inverse--disable': r('ui-color-blue-200'),

  // Secondary
  'ui-surface-secondary': r('ui-color-grey-800'),
  'ui-surface-secondary--default--hover': r('ui-color-grey-700'),
  'ui-surface-secondary--default--focus': r('ui-color-grey-825'),
  'ui-surface-secondary--default--active': r('ui-color-grey-925'),
  'ui-surface-secondary--default--disable': r('ui-color-grey-825'),
  'ui-surface-secondary--inverse': r('ui-color-grey-150'),
  'ui-surface-secondary--inverse--hover': r('ui-color-grey-200'),
  'ui-surface-secondary--inverse--focus': r('ui-color-grey-150'),
  'ui-surface-secondary--inverse--active': r('ui-color-grey-250'),
  'ui-surface-secondary--inverse--disable': r('ui-color-grey-150'),

  // Tertiary (no fill) and clear (transparent with a hover tint)
  'ui-surface-tertiary': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--hover': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--focus': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--active': r('ui-color-transparent-grey-200-5'),
  'ui-surface-tertiary--default--disable': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--inverse--active': r('ui-color-transparent-grey-950-10'),
  'ui-surface-clear': 'transparent',
  'ui-surface-clear--default--hover': r('ui-color-transparent-grey-200-5'),
  'ui-surface-clear--default--focus': 'transparent',
  'ui-surface-clear--default--active': r('ui-color-transparent-grey-200-10'),
  'ui-surface-clear--default--disable': 'transparent',
  'ui-surface-clear--inverse--hover': r('ui-color-grey-950'),
  'ui-surface-clear--inverse--active': r('ui-color-grey-950'),

  // Negative
  'ui-surface-negative': r('ui-color-red-600'),
  'ui-surface-negative--default--hover': r('ui-color-red-500'),
  'ui-surface-negative--default--focus': r('ui-color-red-600'),
  'ui-surface-negative--default--active': r('ui-color-red-700'),
  'ui-surface-negative--default--disable': r('ui-color-red-800'),

  // Overlays (tints over the current surface)
  'ui-surface-transparent--overlay1': r('ui-color-transparent-grey-0-35'),
  'ui-surface-transparent--overlay2': r('ui-color-transparent-grey-200-5'),
  'ui-surface-transparent--overlay3': r('ui-color-transparent-grey-200-10'),
  'ui-surface-transparent--overlay4': r('ui-color-transparent-grey-200-20'),
} satisfies Record<string, TokenValue>;

export type L1Token = keyof typeof l1Dark;

/** Store V3 light palette (handover.md §3). Same keys as dark. */
export const l1Light: Record<L1Token, TokenValue> = {
  ...statics,
  // ── TYPE ────────────────────────────────────────────────────────────────
  'ui-type-0': r('ui-color-grey-900'),
  'ui-type-1': r('ui-color-grey-700'),
  'ui-type-2': r('ui-color-grey-650'), // AA: was grey-550 (Store V3)
  'ui-type-3': r('ui-color-grey-600'), // AA on surface-0…3: was grey-450 (Store V3)
  'ui-type-4': r('ui-color-grey-300'),
  'ui-type-accent': r('ui-color-blue-600'),
  'ui-type-accent--inverse': r('ui-color-blue-400'),
  'ui-type-accent--default--disable': r('ui-color-transparent-grey-500-40'),
  'ui-type-accent--default--error': r('ui-color-red-600'),
  'ui-type-accent--default--success': r('ui-color-green-700'),
  'ui-type-accent--default--warning': r('ui-color-amber-700'),
  'ui-type-0--inverse': r('ui-color-grey-50'),
  'ui-type-1--inverse': r('ui-color-grey-200'),
  'ui-type-2--inverse': r('ui-color-grey-350'),
  'ui-type-3--inverse': r('ui-color-grey-450'), // AA: was grey-500
  'ui-type-4--inverse': r('ui-color-grey-700'),

  // ── EDGE ────────────────────────────────────────────────────────────────
  'ui-edge-0': r('ui-color-grey-900'),
  'ui-edge-1': r('ui-color-grey-700'),
  'ui-edge-2': r('ui-color-grey-550'),
  'ui-edge-3': r('ui-color-grey-450'),
  'ui-edge-4': r('ui-color-grey-250'),
  'ui-edge-5': r('ui-color-grey-200'),
  'ui-edge-6': r('ui-color-grey-150'),
  'ui-edge-7': r('ui-color-grey-75'),
  'ui-edge-6--default--disable': r('ui-color-grey-150'),
  'ui-edge-accent': r('ui-color-blue-600'),
  'ui-edge-accent--default--focus': r('ui-color-grey-900'),
  'ui-edge-accent--blurred': r('ui-color-red-600'),
  'ui-edge-accent--closedeyes': r('ui-color-violet-600'),
  'ui-edge-accent--duplicates': r('ui-color-yellow-600'),
  'ui-edge-accent--highlights': r('ui-color-blue-550'),
  'ui-edge-accent--selected': r('ui-color-green-700'),
  'ui-edge-accent--unrated': r('ui-color-grey-400'),
  'ui-edge-error': r('ui-color-red-600'),
  'ui-edge-success': r('ui-color-green-700'),
  'ui-edge-warning': r('ui-color-amber-700'),
  'ui-edge-soft-selection': r('ui-color-green-700'),
  'ui-edge-0-inverse': r('ui-color-grey-0'),
  'ui-edge-1-inverse': r('ui-color-grey-200'),
  'ui-edge-2-inverse': r('ui-color-grey-350'),
  'ui-edge-3-inverse': r('ui-color-grey-500'),
  'ui-edge-4-inverse': r('ui-color-grey-600'),
  'ui-edge-5-inverse': r('ui-color-grey-700'),
  'ui-edge-6-inverse': r('ui-color-grey-800'),
  'ui-edge-6--inverse--disable': r('ui-color-blue-900'),

  // ── SURFACE ─────────────────────────────────────────────────────────────
  'ui-surface-0': r('ui-color-grey-50'),
  'ui-surface-1': r('ui-color-grey-0'),
  'ui-surface-2': r('ui-color-grey-75'),
  'ui-surface-3': r('ui-color-grey-150'),
  'ui-surface-4': r('ui-color-grey-100'),
  'ui-surface-canvas': r('ui-color-grey-100'),
  'ui-surface-dialog': r('ui-color-grey-0'),
  'ui-surface-info': r('ui-color-blue-50'),
  'ui-surface-0--inverse': r('ui-color-grey-950'),
  'ui-surface-1--inverse': r('ui-color-grey-900'),
  'ui-surface-2--inverse': r('ui-color-grey-850'),
  'ui-surface-3--inverse': r('ui-color-grey-800'),
  'ui-surface-error-1': r('ui-color-red-50'),
  'ui-surface-warning-1': r('ui-color-amber-50'),
  'ui-surface-info-1': r('ui-color-blue-50'),
  'ui-surface-success-1': r('ui-color-green-50'),
  'ui-rating-0': r('ui-color-grey-250'),

  // Accent follows Store V3 `primary`: the one brand fill is grey-900.
  'ui-surface-accent': r('ui-color-grey-900'),
  'ui-surface-accent--default--hover': r('ui-color-grey-800'),
  'ui-surface-accent--default--focus': r('ui-color-grey-900'),
  'ui-surface-accent--default--active': r('ui-color-grey-1000'),
  'ui-surface-accent--default--disable': r('ui-color-grey-150'),
  'ui-surface-accent--inverse--disable': r('ui-color-grey-700'),

  'ui-surface-primary': r('ui-color-grey-900'),
  'ui-surface-primary--default--hover': r('ui-color-grey-800'),
  'ui-surface-primary--default--focus': r('ui-color-grey-900'),
  'ui-surface-primary--default--active': r('ui-color-grey-1000'),
  'ui-surface-primary--default--disable': r('ui-color-grey-150'),
  'ui-surface-primary--inverse--disable': r('ui-color-grey-700'),

  // Secondary swaps with its inverse.
  'ui-surface-secondary': r('ui-color-grey-150'),
  'ui-surface-secondary--default--hover': r('ui-color-grey-200'),
  'ui-surface-secondary--default--focus': r('ui-color-grey-150'),
  'ui-surface-secondary--default--active': r('ui-color-grey-250'),
  'ui-surface-secondary--default--disable': r('ui-color-grey-150'),
  'ui-surface-secondary--inverse': r('ui-color-grey-800'),
  'ui-surface-secondary--inverse--hover': r('ui-color-grey-700'),
  'ui-surface-secondary--inverse--focus': r('ui-color-grey-825'),
  'ui-surface-secondary--inverse--active': r('ui-color-grey-925'),
  'ui-surface-secondary--inverse--disable': r('ui-color-grey-825'),

  'ui-surface-tertiary': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--hover': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--focus': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--default--active': r('ui-color-transparent-grey-950-5'),
  'ui-surface-tertiary--default--disable': r('ui-color-transparent-no-fill'),
  'ui-surface-tertiary--inverse--active': r('ui-color-transparent-grey-200-5'),
  'ui-surface-clear': 'transparent',
  'ui-surface-clear--default--hover': r('ui-color-transparent-grey-950-5'),
  'ui-surface-clear--default--focus': 'transparent',
  'ui-surface-clear--default--active': r('ui-color-transparent-grey-950-10'),
  'ui-surface-clear--default--disable': 'transparent',
  'ui-surface-clear--inverse--hover': r('ui-color-grey-50'),
  'ui-surface-clear--inverse--active': r('ui-color-grey-50'),

  // Destructive stays red-600 (white on red-600 passes AA; on red-500 it does not).
  'ui-surface-negative': r('ui-color-red-600'),
  'ui-surface-negative--default--hover': r('ui-color-red-700'),
  'ui-surface-negative--default--focus': r('ui-color-red-600'),
  'ui-surface-negative--default--active': r('ui-color-red-800'),
  'ui-surface-negative--default--disable': r('ui-color-red-200'),

  'ui-surface-transparent--overlay1': r('ui-color-transparent-grey-950-35'),
  'ui-surface-transparent--overlay2': r('ui-color-transparent-grey-950-5'),
  'ui-surface-transparent--overlay3': r('ui-color-transparent-grey-950-10'),
  'ui-surface-transparent--overlay4': r('ui-color-transparent-grey-950-20'),
};

export type ThemeMode = 'dark' | 'light';
export const l1Themes: Record<ThemeMode, Record<L1Token, TokenValue>> = {
  dark: l1Dark,
  light: l1Light,
};

/**
 * Token runtime.
 *
 *   L0 primitives  ─►  L1 semantic (dark | light)  ─►  L1 component tokens
 *
 * All three layers are emitted as CSS custom properties by `buildTokenCss()`
 * (mounted by <DesignSystemProvider/>). Code reads them through the helpers:
 *
 *   t('ui-surface-1')            → 'var(--ui-surface-1)'      (semantic)
 *   c('c-button-primary-surface') → 'var(--c-button-primary-surface)' (component)
 *   space(12)                    → 'var(--ui-spacing-12)'
 *   radius('lg')                 → 'var(--ui-rounded-lg)'
 *   textStyle('14-r')        → { fontSize, fontWeight, lineHeight, letterSpacing, fontFamily }
 */
import { l0, type L0Token } from './l0';
import { l1Typography } from './l1.typography';
import { l1Themes, type L1Token, type ThemeMode, type TokenValue } from './l1.semantic';
import { l1Components, l1ComponentThemeOverrides, type ComponentToken, type ComponentTokenRef } from './l1.components';

export { l0, l1Typography, l1Themes, l1Components, l1ComponentThemeOverrides };
export type { L0Token, L1Token, ThemeMode, ComponentToken };

const v = (name: string) => `var(--${name})`;

/** Semantic (L1) token as a CSS value. */
export const t = (token: L1Token) => v(token);
/** Component (L1 component) token as a CSS value. */
export const c = (token: ComponentToken) => v(token);
/** Primitive (L0) token as a CSS value. Use only for decoration/status with no semantic mapping. */
export const p = (token: L0Token) => v(token);

export type SpaceStep =
  0 | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 56 | 60 | 64 | 80;
export const space = (n: SpaceStep) => v(`ui-spacing-${n}`);

export type RadiusStep = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'full';
export const radius = (r: RadiusStep) => v(`ui-rounded-${r}`);

export type StrokeStep = 0 | 1 | 2 | 3 | 4;
export const stroke = (n: StrokeStep) => v(`ui-stroke-${n}`);

/** v2 type scale (`Typography` variants): `{size}-{weight}` — sb semibold · m medium · r regular. */
export type TextStyleName =
  | '48-sb' | '36-sb' | '30-sb' | '20-sb' | '16-sb' | '14-sb' | '13-sb'
  | '16-r' | '14-r' | '13-r' | '12-r'
  | '14-m' | '13-m' | '12-m' | '11-m' | '10-m'
  | '12-sb' | '11-sb' | '10-sb';

/**
 * All four typography properties of a named text style.
 * `uppercase` adds the section-label treatment (uppercase + 0.5px tracking).
 */
export const textStyle = (name: TextStyleName, opts?: { uppercase?: boolean }) => ({
  fontFamily: v('ui-font-family-base'),
  fontSize: v(`ui-text-${name}-size`),
  fontWeight: v(`ui-text-${name}-weight`),
  lineHeight: v(`ui-text-${name}-line-height`),
  letterSpacing: opts?.uppercase ? v('ui-letter-spacing-1') : v(`ui-text-${name}-tracking`),
  ...(opts?.uppercase ? { textTransform: 'uppercase' as const } : {}),
});

/** Icon sizes allowed by the design system (Phosphor): S 12 · M 16 · L 20 · XL 24. */
export const iconSize = { s: 12, m: 16, l: 20, xl: 24 } as const;
export type IconSize = keyof typeof iconSize;

// ── Resolution (for MUI palette, which needs real colour strings) ─────────
const resolveL0 = (k: L0Token) => l0[k];
const resolveL1Value = (val: TokenValue) => (typeof val === 'string' ? val : resolveL0(val.ref));
export const resolveSemantic = (mode: ThemeMode, token: L1Token) => resolveL1Value(l1Themes[mode][token]);

const componentRefToCss = (ref: ComponentTokenRef) =>
  typeof ref === 'string' ? ref : 'l1' in ref ? v(ref.l1) : v(ref.l0);

// ── CSS emission ──────────────────────────────────────────────────────────
const block = (entries: [string, string][]) => entries.map(([k, val]) => `  --${k}: ${val};`).join('\n');

/** Value of a component token in a theme (base map + that theme's override). */
export const resolveComponentRef = (mode: ThemeMode, token: ComponentToken) =>
  l1ComponentThemeOverrides[mode][token] ?? l1Components[token];

/**
 * Emits every layer as CSS custom properties (handover.md §4 "inheritance trick"):
 *
 *   :root                                  L0 primitives + typography
 *   :root, [data-theme=dark]               L1 semantic (dark, default)
 *   [data-theme=light]                     L1 semantic (light)
 *   :root, [data-theme], [data-surface-area]   L1 component tokens
 *   [data-theme=light]                     component → L1 theme mapping (light)
 *
 * Component tokens are re-declared on every scope that re-points L1, so a nested
 * `data-theme` or a recoloured `data-surface-area` region re-resolves them locally.
 */
export function buildTokenCss() {
  const l0Css = block(Object.entries(l0));
  const typo = block(Object.entries(l1Typography));
  const comp = block(Object.entries(l1Components).map(([k, ref]) => [k, componentRefToCss(ref)]));
  const theme = (mode: ThemeMode) =>
    block(
      Object.entries(l1Themes[mode]).map(([k, val]) => [
        k,
        typeof val === 'string' ? val : v(val.ref),
      ]),
    );
  const mapping = (mode: ThemeMode) =>
    block(Object.entries(l1ComponentThemeOverrides[mode]).map(([k, ref]) => [k, componentRefToCss(ref as ComponentTokenRef)]));
  return `
:root {
  /* L0 — primitives */
${l0Css}
  /* L1 — typography */
${typo}
}
:root, [data-theme="dark"] {
  color-scheme: dark;
  /* L1 — semantic (dark) */
${theme('dark')}
}
[data-theme="light"] {
  color-scheme: light;
  /* L1 — semantic (light) */
${theme('light')}
}
:root, [data-theme], [data-surface-area] {
  /* L1 — component tokens */
${comp}
}
[data-theme="light"] {
  /* L1 — component → L1 mapping (light) */
${mapping('light')}
}
`;
}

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
 *   textStyle('body-14r')        → { fontSize, fontWeight, lineHeight, letterSpacing, fontFamily }
 */
import { l0, type L0Token } from './l0';
import { l1Typography } from './l1.typography';
import { l1Themes, type L1Token, type ThemeMode, type TokenValue } from './l1.semantic';
import { l1Components, type ComponentToken, type ComponentTokenRef } from './l1.components';

export { l0, l1Typography, l1Themes, l1Components };
export type { L0Token, L1Token, ThemeMode, ComponentToken };

const v = (name: string) => `var(--${name})`;

/** Semantic (L1) token as a CSS value. */
export const t = (token: L1Token) => v(token);
/** Component (L1 component) token as a CSS value. */
export const c = (token: ComponentToken) => v(token);
/** Primitive (L0) token as a CSS value. Use only for decoration/status with no semantic mapping. */
export const p = (token: L0Token) => v(token);

export type SpaceStep =
  0 | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 56 | 60 | 64;
export const space = (n: SpaceStep) => v(`ui-spacing-${n}`);

export type RadiusStep = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'full';
export const radius = (r: RadiusStep) => v(`ui-rounded-${r}`);

export type StrokeStep = 1 | 2 | 3 | 4;
export const stroke = (n: StrokeStep) => v(`ui-stroke-${n}`);

export type TextStyleName =
  | 'heading-48sb' | 'heading-36sb' | 'heading-30sb' | 'heading-20sb' | 'heading-16sb'
  | 'heading-14sb' | 'heading-13sb'
  | 'body-16r' | 'body-14r' | 'body-13r' | 'body-12r'
  | 'label-14m' | 'label-13m' | 'label-12m' | 'label-11m' | 'label-10m'
  | 'subheading-12sb' | 'subheading-11sb';

/** All four typography properties of a named text style (+ uppercase for subheadings). */
export const textStyle = (name: TextStyleName) => ({
  fontFamily: v('ui-font-family-base'),
  fontSize: v(`ui-text-${name}-size`),
  fontWeight: v(`ui-text-${name}-weight`),
  lineHeight: v(`ui-text-${name}-line-height`),
  letterSpacing: v(`ui-text-${name}-tracking`),
  ...(name.startsWith('subheading') ? { textTransform: 'uppercase' as const } : {}),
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
:root, [data-theme] {
  /* L1 — component tokens */
${comp}
}
`;
}

/**
 * Helpers for the Foundations MDX docs. They read the token sources directly,
 * so the docs always reflect src/design-system/tokens.
 */
import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { DesignSystemProvider } from '../theme/DesignSystemProvider';
import {
  l0, l1ComponentThemeOverrides, l1Components, l1Themes, resolveSemantic, textStyle,
  type L0Token, type L1Token, type TextStyleName,
} from '../tokens';

const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12 };

function Frame({ children }: { children: ReactNode }) {
  return (
    <DesignSystemProvider mode="dark">
      <Box sx={{ background: 'var(--ui-surface-0)', color: 'var(--ui-type-1)', p: 2, borderRadius: 2, my: 2, overflowX: 'auto' }}>
        {children}
      </Box>
    </DesignSystemProvider>
  );
}

function Swatch({ color, size = 28 }: { color: string; size?: number }) {
  return (
    <Box
      sx={{
        width: size, height: size, borderRadius: 1, flexShrink: 0, background: color,
        boxShadow: 'inset 0 0 0 1px rgba(128,128,128,.35)',
        backgroundImage: `linear-gradient(${color}, ${color}), repeating-conic-gradient(#808080 0 25%, #c0c0c0 0 50%)`,
        backgroundSize: '100% 100%, 8px 8px',
      }}
    />
  );
}

/** Every `ui-color-<hue>-*` primitive, one row per hue. */
export function ColorScales() {
  const hues = new Map<string, [L0Token, string][]>();
  for (const [k, v] of Object.entries(l0) as [L0Token, string][]) {
    const m = k.match(/^ui-color-([a-z]+)-/);
    if (!m) continue;
    if (!hues.has(m[1])) hues.set(m[1], []);
    hues.get(m[1])!.push([k, v]);
  }
  return (
    <Frame>
      {[...hues.entries()].map(([hue, list]) => (
        <Box key={hue} sx={{ mb: 2 }}>
          <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: 'var(--ui-type-2)', mb: 1 }}>{hue}</Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {list.map(([k, v]) => (
              <Box key={k} sx={{ width: 84 }} title={`--${k}: ${v}`}>
                <Swatch color={v} size={84} />
                <Box sx={{ ...mono, fontSize: 10, mt: 0.5, color: 'var(--ui-type-2)' }}>{k.replace(`ui-color-${hue}-`, '')}</Box>
                <Box sx={{ ...mono, fontSize: 10, color: 'var(--ui-type-3)' }}>{v}</Box>
              </Box>
            ))}
          </Box>
        </Box>
      ))}
    </Frame>
  );
}

/** Table of L0 primitives with a given prefix (spacing, rounded, stroke, font-size…). */
export function PrimitiveTable({ prefix, preview }: { prefix: string; preview: 'spacing' | 'radius' | 'stroke' | 'text' }) {
  const rows = (Object.entries(l0) as [L0Token, string][]).filter(([k]) => k.startsWith(prefix));
  return (
    <Frame>
      {rows.map(([k, v]) => (
        <Box key={k} sx={{ display: 'grid', gridTemplateColumns: '240px 80px 1fr', alignItems: 'center', gap: 2, py: 0.5 }}>
          <Box sx={mono}>--{k}</Box>
          <Box sx={{ ...mono, color: 'var(--ui-type-3)' }}>{v}</Box>
          <Box>
            {preview === 'spacing' && <Box sx={{ height: 12, width: `var(--${k})`, background: 'var(--ui-surface-primary)' }} />}
            {preview === 'radius' && <Box sx={{ width: 48, height: 32, borderRadius: `var(--${k})`, background: 'var(--ui-surface-3)', border: '1px solid var(--ui-edge-4)' }} />}
            {preview === 'stroke' && <Box sx={{ width: 120, borderTop: `var(--${k}) solid var(--ui-type-1)` }} />}
            {preview === 'text' && <Box sx={{ fontSize: `var(--${k})`, color: 'var(--ui-type-0)' }}>Seaside Wedding</Box>}
          </Box>
        </Box>
      ))}
    </Frame>
  );
}

/** Every L1 semantic token with its dark and light resolved values. */
export function SemanticTable() {
  const keys = Object.keys(l1Themes.dark) as L1Token[];
  const ref = (mode: 'dark' | 'light', k: L1Token) => {
    const v = l1Themes[mode][k];
    return typeof v === 'string' ? v : v.ref;
  };
  return (
    <Frame>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(260px,1fr) 1fr 1fr', gap: 1, ...textStyle('11-sb', { uppercase: true }), color: 'var(--ui-type-3)', mb: 1 }}>
        <span>Token</span><span>Dark</span><span>Light</span>
      </Box>
      {keys.map((k) => (
        <Box key={k} sx={{ display: 'grid', gridTemplateColumns: 'minmax(260px,1fr) 1fr 1fr', gap: 1, alignItems: 'center', py: 0.5, borderTop: '1px solid var(--ui-edge-6)' }}>
          <Box sx={mono}>--{k}</Box>
          {(['dark', 'light'] as const).map((m) => (
            <Box key={m} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Swatch color={resolveSemantic(m, k)} />
              <Box>
                <Box sx={{ ...mono, fontSize: 11 }}>{ref(m, k)}</Box>
                <Box sx={{ ...mono, fontSize: 10, color: 'var(--ui-type-3)' }}>{resolveSemantic(m, k)}</Box>
              </Box>
            </Box>
          ))}
        </Box>
      ))}
    </Frame>
  );
}

/** Every component token → the L1/L0 token it references, with a live swatch (follows the theme). */
export function ComponentTable() {
  const groups = new Map<string, [string, string][]>();
  for (const [k, r] of Object.entries(l1Components)) {
    const ref = typeof r === 'string' ? r : 'l1' in r ? `--${r.l1}` : `--${r.l0}`;
    const g = k.split('-')[1];
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push([k, ref]);
  }
  return (
    <Frame>
      {[...groups.entries()].map(([g, rows]) => (
        <Box key={g} sx={{ mb: 2 }}>
          <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: 'var(--ui-type-2)', mb: 1 }}>{g}</Box>
          {rows.map(([k, ref]) => (
            <Box key={k} sx={{ display: 'grid', gridTemplateColumns: '40px minmax(280px,1fr) 1fr', gap: 1, alignItems: 'center', py: 0.5, borderTop: '1px solid var(--ui-edge-6)' }}>
              {ref.includes('rounded') ? <Box sx={{ width: 28, height: 20, borderRadius: `var(--${k})`, background: 'var(--ui-surface-3)' }} /> : <Swatch color={`var(--${k})`} />}
              <Box sx={mono}>--{k}</Box>
              <Box sx={{ ...mono, color: 'var(--ui-type-3)' }}>→ {ref}</Box>
            </Box>
          ))}
        </Box>
      ))}
    </Frame>
  );
}

const refName = (r: unknown) =>
  typeof r === 'string' ? r : r && typeof r === 'object' && 'l1' in r ? `--${(r as { l1: string }).l1}` : `--${(r as { l0: string }).l0}`;

/** Component tokens that point at a different L1 token in the light theme (handover §5 "theme mapping"). */
export function ThemeMappingTable() {
  const rows = Object.entries(l1ComponentThemeOverrides.light);
  return (
    <Frame>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(240px,1fr) 1fr 1fr', gap: 1, ...mono, color: 'var(--ui-type-3)', pb: 0.5 }}>
        <span>Component token</span><span>Dark (base)</span><span>Light</span>
      </Box>
      {rows.map(([k, r]) => (
        <Box key={k} sx={{ display: 'grid', gridTemplateColumns: 'minmax(240px,1fr) 1fr 1fr', gap: 1, py: 0.5, borderTop: '1px solid var(--ui-edge-6)', ...mono }}>
          <span>--{k}</span>
          <span>{refName(l1Components[k as keyof typeof l1Components])}</span>
          <span>{refName(r)}</span>
        </Box>
      ))}
    </Frame>
  );
}

const STYLES: TextStyleName[] = [
  '48-sb', '36-sb', '30-sb', '20-sb', '16-sb', '14-sb', '13-sb',
  '16-r', '14-r', '13-r', '12-r',
  '14-m', '13-m', '12-m', '11-m', '10-m',
  '12-sb', '11-sb', '10-sb',
];

/** Each named text style rendered with its token name. */
export function TypeScale() {
  return (
    <Frame>
      {STYLES.map((s) => (
        <Box key={s} sx={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 2, alignItems: 'baseline', py: 1, borderTop: '1px solid var(--ui-edge-6)' }}>
          <Box sx={mono}>--ui-text-{s}-*</Box>
          <Box sx={{ ...textStyle(s), color: 'var(--ui-type-0)' }}>Cull, edit and retouch with AI</Box>
        </Box>
      ))}
    </Frame>
  );
}

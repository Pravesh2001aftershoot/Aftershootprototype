import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';
import { useEffect, useMemo, type ReactNode } from 'react';
import { buildTokenCss, type ThemeMode } from '../tokens';
import { buildTheme } from './theme';

const tokenCss = buildTokenCss();

const baseCss = `
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
  display: inline-flex; align-items: center; justify-content: center;
  user-select: none; line-height: 1; vertical-align: middle; flex-shrink: 0;
}
* { box-sizing: border-box; }
html, body, #root { height: 100%; }
body { margin: 0; -webkit-font-smoothing: antialiased; overscroll-behavior: none; }
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-thumb { background: var(--ui-edge-5); border-radius: 9999px; }
::-webkit-scrollbar-track { background: transparent; }
:focus-visible { outline: var(--ui-stroke-4) solid var(--ui-edge-accent--default--focus); outline-offset: 1px; }
@keyframes ds-spin { to { transform: rotate(360deg); } }
@keyframes ds-shimmer { 0% { opacity: .4 } 50% { opacity: .8 } 100% { opacity: .4 } }
@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
`;

/**
 * Root provider for every screen and every Storybook story.
 * Emits L0 / L1 / component tokens as CSS variables and installs the MUI theme.
 */
export function DesignSystemProvider({ mode = 'dark', children }: { mode?: ThemeMode; children: ReactNode }) {
  const theme = useMemo(() => buildTheme(mode), [mode]);
  // Portalled MUI layers (menus, dialogs, tooltips) render on <body>, so the theme attribute lives on <html> too.
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={tokenCss + baseCss} />
      <div data-theme={mode} style={{ display: 'contents' }}>
        {children}
      </div>
    </ThemeProvider>
  );
}

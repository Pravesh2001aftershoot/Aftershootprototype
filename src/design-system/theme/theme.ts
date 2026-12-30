/**
 * MUI theme built from design tokens.
 *
 * MUI's palette needs concrete colour strings (it computes contrast/alpha),
 * so palette values are RESOLVED from L1 semantic tokens for the given mode.
 * Every component override uses CSS variables (`c()` / `t()`), so components
 * follow the active `data-theme` without rebuilding the theme.
 */
import { createTheme, type ThemeOptions } from '@mui/material/styles';
import { c, resolveSemantic, t, textStyle, type ThemeMode } from '../tokens';

export const breakpoints = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } as const;

export function buildTheme(mode: ThemeMode = 'dark') {
  const r = (k: Parameters<typeof resolveSemantic>[1]) => resolveSemantic(mode, k);
  const options: ThemeOptions = {
    breakpoints: { values: breakpoints },
    palette: {
      mode,
      primary: { main: r('ui-surface-primary'), contrastText: r('ui-type-white') },
      error: { main: r('ui-surface-negative') },
      success: { main: r('ui-surface-selected') },
      warning: { main: r('ui-surface-warning') },
      background: { default: r('ui-surface-0'), paper: r('ui-surface-1') },
      text: { primary: r('ui-type-1'), secondary: r('ui-type-2'), disabled: r('ui-type-4') },
      divider: r('ui-edge-6'),
    },
    typography: {
      fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: 13,
      button: { textTransform: 'none' },
    },
    shape: { borderRadius: 8 },
    zIndex: { modal: 1300, snackbar: 1400, tooltip: 1500 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: t('ui-surface-0'), color: t('ui-type-1'), ...textStyle('body-13r') },
        },
      },
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiTooltip: {
        defaultProps: { arrow: false, enterDelay: 200, disableInteractive: true },
        styleOverrides: {
          tooltip: {
            backgroundColor: c('c-tooltip-surface'),
            color: c('c-tooltip-type'),
            ...textStyle('label-12m'),
            padding: '4px 8px',
            borderRadius: 'var(--ui-rounded-md)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: c('c-menu-surface'),
            border: `var(--ui-stroke-2) solid ${c('c-menu-edge')}`,
            borderRadius: 'var(--ui-rounded-lg)',
            boxShadow: '0 8px 24px rgba(0,0,0,.4)',
          },
          list: { padding: 'var(--ui-spacing-4)' },
        },
      },
      MuiPopover: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: c('c-dialog-surface'),
            border: `var(--ui-stroke-2) solid ${c('c-dialog-edge')}`,
            borderRadius: 'var(--ui-rounded-2xl)',
            color: t('ui-type-1'),
          },
        },
      },
      // Scrim only for visible backdrops (dialogs); menus/popovers use an invisible one.
      MuiBackdrop: { styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: c('c-dialog-scrim') } } } },
      MuiDivider: { styleOverrides: { root: { borderColor: c('c-divider') } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundColor: c('c-panel-surface'), backgroundImage: 'none' } } },
    },
  };
  return createTheme(options);
}

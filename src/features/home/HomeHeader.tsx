import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useRef, useState } from 'react';
import {
  Button, Icon, IconButton, Menu, MenuItem, Text, c, radius, space, stroke, t, textStyle, type IconName,
} from '../../design-system';
import { ThemeToggle } from '../../app/ThemeToggle';

const NAV: { label: string; icon: IconName; active?: boolean }[] = [
  { label: 'Home', icon: 'house', active: true },
  { label: 'AI Profiles', icon: 'sparkle' },
  { label: 'Marketplace', icon: 'storefront' },
];

/** Home header: logo, Founders badge, primary nav, utility icons, avatar. Nav buttons are decorative (no actions). */
export function HomeHeader() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const menuRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <Box
      component="header"
      sx={{
        height: 48, flexShrink: 0, display: 'flex', alignItems: 'center', gap: space(12), px: { xs: space(12), sm: space(20) },
        backgroundColor: c('c-appbar-surface'), borderBottom: `${stroke(2)} solid ${c('c-divider')}`,
      }}
    >
      {compact && <IconButton ref={menuRef} icon="list" label="Menu" size="sm" onClick={() => setMenuOpen(true)} />}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8) }}>
        <Icon name="aperture" size="l" filled color={t('ui-type-0')} />
        {!phone && <Text variant="14-sb" color="full">aftershoot</Text>}
        <Box sx={{ p: '1px', borderRadius: radius('md'), background: `linear-gradient(90deg, ${t('ui-brand-gradient-start')}, ${t('ui-brand-gradient-end')}, ${t('ui-type-accent')})` }}>
          <Box sx={{ px: space(6), height: 18, display: 'flex', alignItems: 'center', borderRadius: radius('md'), backgroundColor: c('c-appbar-surface'), ...textStyle('11-sb', { uppercase: true }), color: t('ui-type-1') }}>
            Founders
          </Box>
        </Box>
      </Box>
      {!compact && (
        <Box component="nav" sx={{ display: 'flex', gap: space(4), ml: space(12) }}>
          {NAV.map((n) => (
            <Button key={n.label} variant="text" size="sm" prefixIcon={n.icon} aria-current={n.active ? 'page' : undefined}
              sx={n.active ? { color: t('ui-type-0'), backgroundColor: t('ui-surface-tertiary--default--active') } : undefined}>
              {n.label}
            </Button>
          ))}
        </Box>
      )}
      <Box sx={{ flex: 1 }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4) }}>
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <IconButton icon="chat-circle" label="Chat" size="sm" tooltip={false} />
          <Box sx={{ position: 'absolute', top: 5, right: 5, width: 6, height: 6, borderRadius: '50%', backgroundColor: t('ui-type-accent--default--success'), pointerEvents: 'none' }} />
        </Box>
        {!phone && <IconButton icon="graduation-cap" label="Tutorials" size="sm" tooltip={false} />}
        {!phone && <IconButton icon="gear" label="Settings" size="sm" tooltip={false} />}
        <ThemeToggle />
        {!phone ? (
          <Button variant="text" size="sm" prefixIcon="lightning" sx={{ '& .ds-icon': { color: t('ui-type-accent--default--warning') } }}>Upgrade</Button>
        ) : (
          <IconButton icon="lightning" label="Upgrade" size="sm" tooltip={false} sx={{ '& .ds-icon': { color: t('ui-type-accent--default--warning') } }} />
        )}
        <IconButton icon="dots-three-vertical" label="More" size="sm" tooltip={false} />
        <Box aria-hidden sx={{ width: 28, height: 28, borderRadius: '50%', ml: space(4), display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: t('ui-surface-primary'), color: t('ui-type-white'), ...textStyle('12-m') }}>
          S
        </Box>
      </Box>
      <Menu open={menuOpen} anchorEl={menuRef.current} onClose={() => setMenuOpen(false)} align="left" width={200}>
        {NAV.map((n) => (
          <MenuItem key={n.label} label={n.label} icon={n.icon} selected={n.active} onClick={() => setMenuOpen(false)} />
        ))}
        {phone && <MenuItem label="Tutorials" icon="graduation-cap" onClick={() => setMenuOpen(false)} />}
        {phone && <MenuItem label="Settings" icon="gear" onClick={() => setMenuOpen(false)} />}
      </Menu>
    </Box>
  );
}

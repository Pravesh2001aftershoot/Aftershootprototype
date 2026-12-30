import {
  Box, ButtonBase, Divider, Menu as MuiMenu, type MenuProps as MuiMenuProps, type PopoverPosition,
} from '@mui/material';
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { c, radius, space, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Kbd } from '../Kbd/Kbd';

export interface MenuProps extends Omit<MuiMenuProps, 'open'> {
  open: boolean;
  /** Fixed width in px. */
  width?: number;
  /** Open at a pointer position instead of an anchor element (right-click menus). */
  position?: PopoverPosition | null;
  /** Right-align the menu to the anchor (default) or left-align. */
  align?: 'left' | 'right';
  paperSx?: object;
  onListMouseLeave?: () => void;
  /** v2 DropdownMenu item size: sm (32px rows, 12px text) · md (44px rows, 14px text). */
  itemSize?: MenuItemSize;
}

export type MenuItemSize = 'sm' | 'md';
const ItemSizeContext = createContext<MenuItemSize>('sm');

/** Portalled menu (Aftershoot DS v2 DropdownMenu). Flips when there's no room, closes on outside click / Escape. */
export function Menu({ width = 240, position, align = 'right', children, paperSx, onListMouseLeave, itemSize = 'sm', ...rest }: MenuProps) {
  return (
    <ItemSizeContext.Provider value={itemSize}>
    <MuiMenu
      anchorReference={position ? 'anchorPosition' : 'anchorEl'}
      anchorPosition={position ?? undefined}
      anchorOrigin={{ vertical: 'bottom', horizontal: align }}
      transformOrigin={{ vertical: 'top', horizontal: align }}
      slotProps={{
        paper: { sx: { width, maxWidth: 'calc(100vw - 16px)', maxHeight: 'min(645px, calc(100vh - 120px))', mt: '4px', ...paperSx } },
        list: { onMouseLeave: onListMouseLeave },
      }}
      autoFocus={false}
      disableAutoFocusItem
      {...rest}
    >
      {children}
    </MuiMenu>
    </ItemSizeContext.Provider>
  );
}

export interface MenuItemProps {
  label: ReactNode;
  icon?: IconName;
  /** Shortcut key badge on the right. */
  shortcut?: string;
  /** Secondary text on the right (counts, values). */
  meta?: ReactNode;
  checked?: boolean;
  /** Reserve space for a check mark column. */
  checkable?: boolean;
  negative?: boolean;
  disabled?: boolean;
  selected?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Nested items open in a submenu on hover/click. */
  submenu?: ReactNode;
  submenuWidth?: number;
  /** Arbitrary leading content (swatches, checkboxes). */
  leading?: ReactNode;
}

/** A single menu row. Supports icon, check, shortcut, meta text, negative style and submenus. */
export function MenuItem({
  label, icon, shortcut, meta, checked, checkable, negative, disabled, selected, onClick, submenu, submenuWidth = 220, leading,
}: MenuItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [subOpen, setSubOpen] = useState(false);
  const md = useContext(ItemSizeContext) === 'md';
  return (
    <>
      <ButtonBase
        ref={ref}
        role="menuitem"
        disabled={disabled}
        onClick={(e) => (submenu ? setSubOpen(true) : onClick?.(e))}
        onMouseEnter={() => submenu && setSubOpen(true)}
        onMouseLeave={(e) => {
          if (!submenu) return;
          const to = e.relatedTarget as Node | null;
          if (to && ref.current?.parentElement?.contains(to)) setSubOpen(false);
        }}
        sx={{
          width: '100%',
          minHeight: md ? 44 : 32,
          px: space(8),
          py: space(md ? 12 : 8),
          gap: space(8),
          justifyContent: 'flex-start',
          borderRadius: radius('md'),
          color: negative ? c('c-menu-item-type-negative') : c('c-menu-item-type'),
          backgroundColor: selected || subOpen ? c('c-menu-item-surface-hover') : 'transparent',
          ...textStyle(md ? '14-r' : '12-r'),
          textAlign: 'left',
          '& .ds-icon': { color: negative ? undefined : c('c-menu-item-icon') },
          '&:hover': {
            backgroundColor: c('c-menu-item-surface-hover'),
            color: negative ? c('c-menu-item-type-negative') : c('c-menu-item-type-hover'),
            '& .ds-icon': { color: negative ? undefined : c('c-menu-item-icon-hover') },
          },
          '&.Mui-disabled': { color: c('c-menu-item-type-disable'), '& .ds-icon': { color: c('c-menu-item-icon-disable') } },
        }}
      >
        {checkable && <Icon name="check" size="m" style={{ visibility: checked ? 'visible' : 'hidden' }} />}
        {leading}
        {icon && <Icon name={icon} size="m" />}
        <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</Box>
        {meta != null && <Box component="span" sx={{ color: c('c-menu-item-meta') }}>{meta}</Box>}
        {shortcut && <Kbd>{shortcut}</Kbd>}
        {submenu && <Icon name="caret-right" size="m" />}
      </ButtonBase>
      {submenu && (
        <Menu
          open={subOpen}
          anchorEl={ref.current}
          onClose={() => setSubOpen(false)}
          width={submenuWidth}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          sx={{ pointerEvents: 'none', '& .MuiPaper-root': { pointerEvents: 'auto', mt: '-4px', ml: '4px' } }}
          hideBackdrop
          disableScrollLock
          onListMouseLeave={() => setSubOpen(false)}
          onClick={() => setSubOpen(false)}
        >
          {submenu}
        </Menu>
      )}
    </>
  );
}

/** Uppercase section heading inside a menu, with optional action (e.g. "Clear"). */
export function MenuHeading({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: space(8), pt: space(8), pb: space(4), color: c('c-menu-heading-type'), ...textStyle('11-sb', { uppercase: true }) }}>
      <span>{children}</span>
      {action}
    </Box>
  );
}

export function MenuDivider() {
  return <Divider sx={{ my: space(4), borderColor: c('c-menu-divider') }} />;
}

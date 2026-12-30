import { Box, ButtonBase } from '@mui/material';
import { useRef, useState, type ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Menu, MenuHeading, MenuItem, MenuDivider } from '../Menu/Menu';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** Group heading this option belongs to (consecutive options share a heading). */
  group?: string;
  hint?: string;
}

export interface SelectProps<V extends string = string> {
  value: V | null;
  options: SelectOption<V>[];
  onChange: (value: V) => void;
  placeholder?: string;
  /** boxed (default) or underlined. */
  appearance?: 'boxed' | 'underlined' | 'link';
  label?: ReactNode;
  fullWidth?: boolean;
  menuWidth?: number;
  disabled?: boolean;
  /** Extra items appended at the end of the menu (e.g. "Choose Folder…"). */
  footer?: ReactNode;
  size?: 24 | 28 | 32;
}

/** Dropdown select built on the DS Menu. */
export function Select<V extends string = string>({
  value, options, onChange, placeholder = 'Select', appearance = 'boxed', label, fullWidth, menuWidth, disabled, footer, size = 28,
}: SelectProps<V>) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  let lastGroup: string | undefined;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(6), width: fullWidth ? '100%' : undefined, minWidth: 0 }}>
      {label && <Box sx={{ ...textStyle('label-12m'), color: c('c-input-label') }}>{label}</Box>}
      <ButtonBase
        ref={ref}
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-haspopup="listbox"
        sx={{
          height: size,
          px: appearance === 'boxed' ? space(10) : 0,
          gap: space(6),
          justifyContent: 'space-between',
          width: fullWidth ? '100%' : undefined,
          borderRadius: appearance === 'boxed' ? radius('lg') : 0,
          backgroundColor: appearance === 'boxed' ? c('c-input-surface') : 'transparent',
          border: appearance === 'boxed' ? `${stroke(2)} solid ${c('c-input-edge')}` : 'none',
          borderBottom: appearance === 'underlined' ? `${stroke(2)} solid ${c('c-input-underline')}` : undefined,
          color: current ? c('c-input-type') : c('c-input-type-placeholder'),
          ...textStyle('body-12r'),
          textDecoration: appearance === 'link' ? 'underline' : 'none',
          textUnderlineOffset: 3,
          '&:hover': { borderColor: c('c-input-edge-hover') },
          '&.Mui-disabled': { opacity: 0.5 },
        }}
      >
        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: space(6), minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {current?.icon && <Icon name={current.icon} size="m" />}
          {current?.label ?? placeholder}
        </Box>
        {appearance !== 'link' && <Icon name="caret-down" size="m" />}
      </ButtonBase>
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={menuWidth ?? ref.current?.offsetWidth ?? 220} align="left">
        {options.map((o) => {
          const heading = o.group && o.group !== lastGroup ? o.group : null;
          lastGroup = o.group;
          return (
            <Box key={o.value}>
              {heading && <MenuHeading>{heading}</MenuHeading>}
              <MenuItem
                label={o.label}
                icon={o.icon}
                checkable
                checked={o.value === value}
                disabled={o.disabled}
                meta={o.hint}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              />
            </Box>
          );
        })}
        {footer && <MenuDivider />}
        {footer && <Box onClick={() => setOpen(false)}>{footer}</Box>}
      </Menu>
    </Box>
  );
}

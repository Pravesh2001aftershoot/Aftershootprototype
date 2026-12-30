import { Box, ButtonBase } from '@mui/material';
import { useRef, useState, type ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { fieldSizes, type FieldSize } from '../TextField/TextField';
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
  /** v2 field variants (outlined default, underlined) plus `link` (inline underlined text). */
  variant?: 'outlined' | 'underlined' | 'link';
  label?: ReactNode;
  fullWidth?: boolean;
  menuWidth?: number;
  disabled?: boolean;
  /** Extra items appended at the end of the menu (e.g. "Choose Folder…"). */
  footer?: ReactNode;
  /** Same scale as TextField: xs 24 · sm 28 · md 32 · lg 36. */
  size?: FieldSize;
}

/** Dropdown select built on the DS Menu. */
export function Select<V extends string = string>({
  value, options, onChange, placeholder = 'Select', variant = 'outlined', label, fullWidth, menuWidth, disabled, footer, size = 'sm',
}: SelectProps<V>) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  const z = fieldSizes[size];
  const outlined = variant === 'outlined';
  let lastGroup: string | undefined;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(6), width: fullWidth ? '100%' : undefined, minWidth: 0 }}>
      {label && <Box sx={{ ...textStyle('12-m'), color: c('c-input-label') }}>{label}</Box>}
      <ButtonBase
        ref={ref}
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-haspopup="listbox"
        sx={{
          height: z.h,
          px: outlined ? space(z.px as 8 | 10) : 0,
          gap: space(6),
          justifyContent: 'space-between',
          width: fullWidth ? '100%' : undefined,
          borderRadius: outlined ? radius('md') : 0,
          backgroundColor: outlined ? c('c-input-surface') : 'transparent',
          border: outlined ? `${stroke(0)} solid ${c('c-input-edge')}` : 'none',
          borderBottom: variant === 'underlined' ? `${stroke(2)} solid ${c('c-input-underline')}` : undefined,
          color: current ? c('c-input-type') : c('c-input-type-placeholder'),
          ...textStyle(z.text),
          textDecoration: variant === 'link' ? 'underline' : 'none',
          textUnderlineOffset: 3,
          '&:hover:not(.Mui-disabled)': { borderColor: outlined ? c('c-input-edge-hover') : c('c-input-underline-hover') },
          '&.Mui-focusVisible': { borderColor: c('c-input-edge-focus') },
          '&.Mui-disabled': { color: c('c-input-type-disable'), borderColor: c('c-input-edge-disable'), cursor: 'not-allowed' },
        }}
      >
        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: space(6), minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {current?.icon && <Icon name={current.icon} size="m" />}
          {current?.label ?? placeholder}
        </Box>
        {variant !== 'link' && <Icon name="caret-down" size="m" />}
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

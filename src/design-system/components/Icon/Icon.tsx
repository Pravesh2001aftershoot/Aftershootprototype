import type { CSSProperties, SVGAttributes } from 'react';
import { iconSize, type IconSize } from '../../tokens';
import { icons, type IconName } from './icons';

export type { IconName } from './icons';
export { iconNames } from './icons';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'color' | 'name'> {
  /** Phosphor icon name in kebab-case, e.g. `folder-open`. Must be registered in `icons.ts`. */
  name: IconName;
  /** Design-system size: s 12 · m 16 · l 20 · xl 24. */
  size?: IconSize;
  /** Filled weight: use for active / selected / primary / status. Otherwise the regular (outlined) weight. */
  filled?: boolean;
  /** Bold weight, for tiny glyphs that must read at 12px (checkbox tick). Ignored when `filled`. */
  bold?: boolean;
  /** Any CSS colour, normally a token: `t('ui-type-2')`. Defaults to currentColor. */
  color?: string;
}

/** Phosphor icon. The only icon source allowed in the product. */
export function Icon({ name, size = 'm', filled = false, bold = false, color, style, className, ...rest }: IconProps) {
  const Glyph = icons[name];
  const px = iconSize[size];
  const weight = filled ? 'fill' : bold ? 'bold' : 'regular';
  const s: CSSProperties = { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle', ...style };
  return (
    <Glyph
      aria-hidden
      focusable={false}
      size={px}
      weight={weight}
      data-weight={weight}
      color={color ?? 'currentColor'}
      className={className ? `ds-icon ${className}` : 'ds-icon'}
      style={s}
      {...rest}
    />
  );
}

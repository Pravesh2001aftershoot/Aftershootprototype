import type { CSSProperties, HTMLAttributes } from 'react';
import { iconSize, type IconSize } from '../../tokens';

export interface IconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Material Symbols name in snake_case, e.g. `photo_library`. */
  name: string;
  /** Design-system size: sm 12 · md 16 · lg 20 · xl 24. */
  size?: IconSize;
  /** Filled variant — use for active / selected / primary / status. */
  filled?: boolean;
  /** Any CSS colour, normally a token: `t('ui-type-2')`. Defaults to currentColor. */
  color?: string;
}

/** Material Symbols (Outlined) icon. The only icon source allowed in the product. */
export function Icon({ name, size = 'md', filled = false, color, style, ...rest }: IconProps) {
  const px = iconSize[size];
  const s: CSSProperties = {
    fontSize: px,
    width: px,
    height: px,
    color,
    fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 20`,
    transition: 'font-variation-settings .2s ease',
    ...style,
  };
  return (
    <span aria-hidden className="material-symbols-outlined" style={s} {...rest}>
      {name}
    </span>
  );
}

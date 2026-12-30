import { IconButton, type IconButtonSize } from '../design-system';
import { useThemeStore } from './store/useThemeStore';

/** Sun / moon icon button that switches the whole app between the dark and light themes. */
export function ThemeToggle({ size = 'sm' }: { size?: IconButtonSize }) {
  const mode = useThemeStore((s) => s.mode);
  const toggle = useThemeStore((s) => s.toggle);
  const toLight = mode === 'dark';
  return (
    <IconButton
      icon={toLight ? 'sun' : 'moon'}
      label={toLight ? 'Switch to light theme' : 'Switch to dark theme'}
      size={size}
      onClick={toggle}
    />
  );
}

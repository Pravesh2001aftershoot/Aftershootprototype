import { Toast } from '../design-system';
import { useAppStore } from './store/useAppStore';

/** Renders the single app-wide toast from useAppStore. */
export function ToastHost() {
  const toast = useAppStore((s) => s.toast);
  const hide = useAppStore((s) => s.hideToast);
  return (
    <Toast
      key={toast?.id}
      open={!!toast}
      message={toast?.message}
      detail={toast?.detail}
      actionLabel={toast?.actionLabel}
      actionShortcut={toast?.actionShortcut}
      onAction={() => {
        toast?.onAction?.();
        hide();
      }}
      onClose={hide}
    />
  );
}

import { DesignSystemProvider } from '../design-system';
import { HomeScreen } from '../features/home/HomeScreen';
import { CopyScreen } from '../features/import/CopyScreen';
import { ImportDialogs } from '../features/import/ImportDialogs';
import { OneClickWorkflowDialog } from '../features/import/OneClickWorkflowDialog';
import { Workspace } from '../features/workspace/Workspace';
import { useAppStore } from './store/useAppStore';
import { useThemeStore } from './store/useThemeStore';
import { ToastHost } from './ToastHost';

/**
 * One route. The screen comes from useAppStore.screen.
 * Import dialogs, One Click and the toast are always mounted so they can open over any screen.
 * The theme (dark | light) comes from useThemeStore and is switched by <ThemeToggle/>.
 */
export function App() {
  const screen = useAppStore((s) => s.screen);
  const session = useAppStore((s) => s.albumSession);
  const mode = useThemeStore((s) => s.mode);
  return (
    <DesignSystemProvider mode={mode}>
      {screen === 'home' && <HomeScreen />}
      {screen === 'copy' && <CopyScreen />}
      {screen === 'album' && <Workspace key={session} />}
      <ImportDialogs />
      <OneClickWorkflowDialog />
      <ToastHost />
    </DesignSystemProvider>
  );
}

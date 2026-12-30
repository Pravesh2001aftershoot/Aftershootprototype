/**
 * A SliderRow bound to one edit key of the current photo.
 * While dragging, the value lives in useLoupeUi.draft (canvas previews it live);
 * history receives ONE step on pointer-up (or 350ms after the last key nudge).
 */
import { useEffect, useRef } from 'react';
import { SliderRow, type SliderRowProps } from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { useLoupeUi } from './useLoupeUi';

export interface EditSliderProps extends Omit<SliderRowProps, 'value' | 'onChange'> {
  /** Full edit key, e.g. 'edit:exposure'. */
  editKey: string;
}

export function EditSlider({ editKey, defaultValue = 0, ...rest }: EditSliderProps) {
  const id = useWorkspaceStore((s) => s.currentId);
  const stored = useWorkspaceStore((s) => s.edits[s.currentId]?.[editKey]);
  const draft = useLoupeUi((s) => (s.draft && s.draft.key === editKey && s.draft.photoId === id ? s.draft.value : null));
  const timer = useRef<number | undefined>(undefined);
  const value = draft ?? (typeof stored === 'number' ? stored : defaultValue);

  const commit = () => {
    window.clearTimeout(timer.current);
    const d = useLoupeUi.getState().draft;
    if (!d || d.key !== editKey) return;
    useLoupeUi.getState().setDraft(null);
    useWorkspaceStore.getState().setEdit([d.photoId], editKey, d.value === defaultValue ? undefined : d.value);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div onPointerUp={commit} onPointerCancel={commit} onLostPointerCapture={commit}>
      <SliderRow
        {...rest}
        defaultValue={defaultValue}
        value={value}
        onChange={(v) => {
          useLoupeUi.getState().setDraft({ photoId: id, key: editKey, value: v });
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(commit, 350);
        }}
      />
    </div>
  );
}

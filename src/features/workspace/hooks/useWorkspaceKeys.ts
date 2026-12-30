/**
 * Global workspace keyboard shortcuts (Grid, Loupe, Survey).
 * Ignored while typing, while any dialog is open, and for events a view already handled
 * (views call `e.preventDefault()` on keys they own, e.g. Survey's Tab/A/S/X/Space).
 */
import { useEffect, useRef } from 'react';
import type { Rating } from '../../../design-system';
import { plural } from '../../../app/lib/hash';
import { useAppStore } from '../../../app/store/useAppStore';
import { useWorkspaceStore, zoomToCols, type LoupeTool } from '../../../app/store/useWorkspaceStore';
import { shouldAskOnCopy } from '../modals/SyncSettingsModal';

const isTyping = (el: EventTarget | null) => {
  const n = el as HTMLElement | null;
  if (!n) return false;
  return n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT' || n.isContentEditable;
};
const dialogOpen = () => !!document.querySelector('[role="dialog"]');
const menuOpen = () => !!document.querySelector('.MuiPopover-root .MuiMenu-paper');

export function useWorkspaceKeys(visibleIds: number[], opts: { columns: number }) {
  const ref = useRef({ visibleIds, columns: opts.columns });
  ref.current = { visibleIds, columns: opts.columns };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || isTyping(e.target) || dialogOpen()) return;
      const s = useWorkspaceStore.getState();
      const toast = useAppStore.getState().showToast;
      const { visibleIds: ids, columns } = ref.current;
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key;
      const lower = key.length === 1 ? key.toLowerCase() : key;
      const idx = ids.indexOf(s.currentId);
      const grid = s.view === 'grid';

      const move = (delta: number, extend: boolean) => {
        if (!ids.length) return;
        const next = ids[Math.max(0, Math.min(ids.length - 1, (idx < 0 ? 0 : idx) + delta))];
        if (extend && grid) {
          const anchor = s.selection.length ? s.selection[0] : s.currentId;
          const a = ids.indexOf(anchor);
          const b = ids.indexOf(next);
          const [lo, hi] = a < b ? [a, b] : [b, a];
          useWorkspaceStore.setState({ currentId: next, selection: [anchor, ...ids.slice(lo, hi + 1).filter((x) => x !== anchor)] });
        } else s.select(next);
      };
      const handled = () => e.preventDefault();
      const targets = grid ? s.selection : [s.currentId];

      // ── Undo / redo / clipboard / selection (work even with a menu open) ──
      if (mod && lower === 'z') {
        handled();
        return e.shiftKey ? s.redo() : s.undo();
      }
      if (mod && lower === 'c') {
        if (window.getSelection()?.toString()) return;
        handled();
        return shouldAskOnCopy() ? s.openModal('sync', 'copy') : s.copyEdits();
      }
      if (mod && lower === 'v') {
        handled();
        return s.pasteEdits(grid ? s.selection : s.selection.length > 1 ? s.selection : [s.currentId]);
      }
      if (mod && lower === 'a') {
        handled();
        return s.setSelection(ids, s.currentId);
      }
      if (mod && lower === 'd') {
        handled();
        return s.setSelection([s.currentId], s.currentId);
      }
      if (mod && (key === '[' || key === ']')) {
        handled();
        return toast(`Rotated ${plural(targets.length, 'photo')} ${key === '[' ? 'left' : 'right'}`);
      }
      if (mod && key === "'") {
        handled();
        if (s.tab === 'edit') toast(`Cloned ${plural(targets.length, 'photo')}`);
        return;
      }

      // ── Arrows ──
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        if (e.altKey) return; // faces: handled by Loupe / Survey
        handled();
        return move(key === 'ArrowRight' ? 1 : -1, e.shiftKey);
      }
      if ((key === 'ArrowUp' || key === 'ArrowDown') && grid) {
        handled();
        const rows = e.altKey ? 4 : 1;
        return move((key === 'ArrowDown' ? 1 : -1) * columns * rows, e.shiftKey);
      }

      // ── Ratings ──
      if (!mod && /^[0-5]$/.test(key)) {
        handled();
        return s.setRating(targets, Number(key) as Rating);
      }

      if (mod || e.altKey || menuOpen()) return;

      const goTool = (tool: LoupeTool) => {
        if (useAppStore.getState().isAlbumTethered && s.tab === 'tether') s.setTab('edit');
        else if (s.tab !== 'edit') s.setTab('edit');
        useWorkspaceStore.setState({ view: 'loupe', loupeTool: tool, panelOpen: true });
      };

      switch (lower) {
        case 'd':
          handled();
          return s.toggleFlag(targets);
        case 'y':
          handled();
          return s.toggleHighlight(targets);
        case 'g':
          handled();
          return s.setView('grid');
        case 'l':
          handled();
          return s.setView('loupe');
        case 'n':
          handled();
          return s.setView('survey');
        case '/':
          handled();
          return s.setPanelOpen(!s.panelOpen);
        case '\\':
          if (s.tab === 'edit') {
            handled();
            s.setBefore(!s.before);
          }
          return;
        case 'e':
          if (s.tab === 'edit' && s.view === 'loupe' && s.loupeTool === 'editing') return s.setPanelOpen(!s.panelOpen);
          handled();
          return goTool('editing');
        case 'r':
          if (e.shiftKey) return;
          handled();
          return goTool(s.view === 'loupe' && s.loupeTool === 'crop' ? 'editing' : 'crop');
        case 'm':
          if (e.shiftKey) return;
          handled();
          return goTool(s.view === 'loupe' && s.loupeTool === 'masking' ? 'editing' : 'masking');
        case 'f':
          handled();
          return e.shiftKey ? goTool('retouching') : toast('Open in Fullscreen');
        case 'b':
          if (e.shiftKey) {
            handled();
            goTool('background');
          }
          return;
        case 'j':
          if (e.shiftKey) {
            handled();
            goTool('objectRemoval');
          }
          return;
        case 'Backspace':
        case 'Delete':
          handled();
          return toast(`Delete ${plural(targets.length, 'photo')}`);
        case 'Escape':
          if (s.view === 'loupe' && !['crop', 'masking', 'objectRemoval'].includes(s.loupeTool) && s.tab !== 'tether') s.setView('grid');
          return;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

/** Columns used by ↑/↓ in the grid (matches GridView on desktop). */
export const gridColumns = (tileSize: number, width: number) => (width < 600 ? 2 : width < 900 ? 3 : zoomToCols(tileSize));

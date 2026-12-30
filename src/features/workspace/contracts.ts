/**
 * Contracts between workspace sub-features (shell/grid ↔ loupe/survey).
 * Keep these stable; both sides import from here.
 */
import type { ReactNode } from 'react';
import type { IconName } from '../../design-system';
import type { Photo } from '../../app/data/photos';

/** An icon in the right-hand rail. */
export interface RailItem {
  key: string;
  icon: IconName;
  label: string;
  shortcut?: string;
  /** 'bottom' items sit at the bottom of the rail (Spray Can, Keyboard shortcuts). */
  position?: 'top' | 'bottom';
  /** Draw a divider before this item. */
  dividerBefore?: boolean;
  /** Blue hover label (One Click). */
  tone?: 'default' | 'brand';
  /** Not a panel: runs an action instead of selecting (One Click, Shortcuts). */
  action?: () => void;
  /** Draw as active regardless of selection (Spray Can toggle). */
  active?: boolean;
}

/** Props of KeyFacesGrid (panels/KeyFacesGrid.tsx), used by the grid AI Culling panel, Loupe and Survey. */
export interface KeyFacesGridProps {
  photo: Photo | undefined;
  /** Called with the face index when a face card is clicked. */
  onFaceClick?: (faceIndex: number) => void;
  /** Hovered face index, to outline it on the photo. */
  onFaceHover?: (faceIndex: number | null) => void;
  /** Initial faces per row (1–5). */
  defaultColumns?: number;
}

/** What a view (Grid / Loupe / Survey) contributes to the workspace shell. */
export interface ViewSlots {
  main: ReactNode;
  panel: ReactNode;
  railItems: RailItem[];
  selectedRailKey: string;
  onRailSelect: (key: string) => void;
}

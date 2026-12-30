import { Box } from '@mui/material';
import { memo, type CSSProperties, type ReactNode } from 'react';
import { c, space, stroke, textStyle } from '../../tokens';

export type TileSelection = 'none' | 'selected' | 'current';

export interface PhotoTileProps {
  src: string;
  name?: string;
  /** Right side of the header (stack count, Edited / Retouched tags, checkbox). */
  headerEnd?: ReactNode;
  /** Footer row (highlight star · rating chip · flag). */
  footer?: ReactNode;
  selection?: TileSelection;
  /** CSS filter applied to the photo (edits preview). */
  filter?: string;
  /** Overlay content on top of the photo (Before pill, spinner). */
  overlay?: ReactNode;
  /** Frame aspect ratio (w/h). Photo is contained inside. Default 3:2. */
  aspect?: number;
  onClick?: (e: React.MouseEvent) => void;
  onDoubleClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  /** Dense = no header/footer padding (filmstrip). */
  dense?: boolean;
  imgStyle?: CSSProperties;
  ariaLabel?: string;
}

/**
 * Photo tile used by the album grid, the import grid and the filmstrip.
 * The photo is fitted (never cropped) inside a fixed-ratio frame.
 * Selection changes the fill and an inner ring — never the layout.
 */
export const PhotoTile = memo(function PhotoTile({
  src, name, headerEnd, footer, selection = 'none', filter, overlay, aspect = 1.5, onClick, onDoubleClick, onContextMenu, dense, imgStyle, ariaLabel,
}: PhotoTileProps) {
  const bg = selection === 'current' ? c('c-tile-surface-selected') : selection === 'selected' ? c('c-tile-surface-hover') : c('c-tile-surface');
  const ring = selection === 'current' ? c('c-tile-ring-current') : selection === 'selected' ? c('c-tile-ring-selected') : 'transparent';
  return (
    <Box
      role="gridcell"
      aria-selected={selection !== 'none'}
      aria-label={ariaLabel ?? name}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      sx={{
        position: 'relative',
        p: dense ? '2px' : space(8),
        backgroundColor: bg,
        boxShadow: `inset 0 0 0 ${stroke(2)} ${ring}`,
        borderRight: dense ? 'none' : `${stroke(2)} solid ${c('c-tile-edge')}`,
        borderBottom: dense ? 'none' : `${stroke(2)} solid ${c('c-tile-edge')}`,
        cursor: 'default',
        userSelect: 'none',
        contentVisibility: 'auto',
        transition: 'background-color .15s',
        '&:hover': { backgroundColor: selection === 'none' ? c('c-tile-surface-hover') : bg },
      }}
    >
      {!dense && (name || headerEnd) && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space(6), minHeight: 24, mb: space(4) }}>
          <Box sx={{ ...textStyle('body-12r'), fontSize: 11, color: c('c-tile-name-type'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{name}</Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4), flexShrink: 0 }}>{headerEnd}</Box>
        </Box>
      )}
      <Box sx={{ position: 'relative', width: '100%', aspectRatio: `${aspect}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <img
          src={src}
          alt={name ?? ''}
          draggable={false}
          loading="lazy"
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter, display: 'block', ...imgStyle }}
        />
        {overlay}
      </Box>
      {!dense && footer && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space(6), mt: space(6), minHeight: 20 }}>{footer}</Box>
      )}
    </Box>
  );
});

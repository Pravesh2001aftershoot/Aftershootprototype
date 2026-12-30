/** Survey grid layout (handover "Layout algorithm"). Never more than two rows on screen. */
export const AR = 1.5;
export const GAP = 2;
export const UNDER_H = 32;
export const CELL_PAD = 12;
export const CELL_CHROME_H = UNDER_H + 2 + CELL_PAD;
export const MAX_ZOOM = 400;
export const CLICK_ZOOM = 200;

export interface SurveyLayout { cols: number; rows: number; imgW: number; imgH: number; rowH: number }

export function layout(W: number, H: number, photosInView: number, members: number, maxCols = Infinity): SurveyLayout {
  const shown = Math.max(1, Math.min(photosInView, members));
  let best: SurveyLayout | null = null;
  let bestScore = -1;
  for (let cols = Math.min(maxCols, Math.ceil(shown / 2)); cols <= Math.min(maxCols, shown); cols++) {
    const rows = Math.ceil(shown / cols);
    const cellW = (W - GAP * (cols - 1)) / cols - CELL_PAD;
    const cellH = (H - GAP * (rows - 1)) / rows - CELL_CHROME_H;
    const imgW = Math.max(0, Math.min(cellW, cellH * AR));
    const imgH = imgW / AR;
    const score = imgW * imgH * Math.pow(shown / (cols * rows), 0.7);
    if (score > bestScore + 1) {
      bestScore = score;
      best = { cols, rows, imgW, imgH, rowH: (H - GAP * (rows - 1)) / rows };
    }
  }
  if (!best) {
    // Narrow screens with maxCols below ceil(shown/2): fall back to maxCols columns, scrolling.
    const cols = Math.max(1, Math.min(maxCols, shown));
    const cellW = (W - GAP * (cols - 1)) / cols - CELL_PAD;
    const imgW = Math.max(0, cellW);
    best = { cols, rows: 2, imgW, imgH: imgW / AR, rowH: imgW / AR + CELL_CHROME_H };
  }
  return best;
}

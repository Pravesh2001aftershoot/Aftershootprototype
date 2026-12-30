/**
 * Turns stored edit values into a CSS `filter` string — a lightweight stand-in
 * for the original WebGL pipeline. Values are in readout units (−100…+100,
 * temperature in Kelvin 2000–10000 with 5000 neutral).
 */
import type { Edits } from '../store/useWorkspaceStore';

const n = (e: Edits | undefined, k: string, d = 0) => (typeof e?.[`edit:${k}`] === 'number' ? (e![`edit:${k}`] as number) : d);

export const PROFILE_TINT: Record<string, string> = {
  'Adobe Vivid': 'saturate(1.18) contrast(1.06)',
  'Camera Standard': 'saturate(1.06) contrast(1.04)',
  'Adobe Portrait': 'saturate(0.96)',
};

export function editFilter(e: Edits | undefined): string | undefined {
  if (!e) return undefined;
  const exposure = n(e, 'exposure');
  const contrast = n(e, 'contrast');
  const highlights = n(e, 'highlights');
  const shadows = n(e, 'shadows');
  const whites = n(e, 'whites');
  const blacks = n(e, 'blacks');
  const sat = n(e, 'saturation');
  const vib = n(e, 'vibrance');
  const clarity = n(e, 'clarity') + n(e, 'texture') * 0.5 + n(e, 'dehaze') * 0.6;
  const temp = n(e, 'temp', 5000);
  const tint = n(e, 'tint', 10) - 10;

  const brightness = 1 + exposure / 100 + (shadows + whites) / 600 - (highlights < 0 ? highlights / -800 : 0) - blacks / 800;
  const con = 1 + contrast / 200 + clarity / 400 + (blacks < 0 ? -blacks / 600 : 0);
  const saturate = 1 + sat / 100 + vib / 160;
  const warm = Math.max(-1, Math.min(1, (temp - 5000) / 3000));
  const parts = [
    `brightness(${brightness.toFixed(3)})`,
    `contrast(${con.toFixed(3)})`,
    `saturate(${saturate.toFixed(3)})`,
  ];
  if (warm > 0) parts.push(`sepia(${(warm * 0.35).toFixed(3)})`);
  if (warm < 0) parts.push(`hue-rotate(${(warm * -18).toFixed(1)}deg)`, `saturate(${(1 + warm * 0.15).toFixed(3)})`);
  if (tint) parts.push(`hue-rotate(${(tint * 0.3).toFixed(1)}deg)`);
  const profile = typeof e.colorProfile === 'string' ? PROFILE_TINT[e.colorProfile] : undefined;
  if (profile) parts.push(profile);
  return parts.join(' ');
}

/** Crop/rotate stored as crop:rotation (deg) and crop:ratio ("original" | "1:1" | …). */
export function cropStyle(e: Edits | undefined) {
  const rotation = typeof e?.['crop:rotation'] === 'number' ? (e['crop:rotation'] as number) : 0;
  const ratio = typeof e?.['crop:ratio'] === 'string' ? (e['crop:ratio'] as string) : 'original';
  return { rotation, ratio };
}

/**
 * Album photo model + generator.
 *
 * Pictures come from picsum.photos (seeded, so stable). Like the original
 * prototype, a small set of distinct pictures repeats to fill an album, and
 * ~35% of images get a stack of "duplicates" (same picture, own id/rating/name).
 */
import type { Rating } from '../../design-system';
import { hash, pick } from '../lib/hash';

export type Verdict = 'selected' | 'highlights' | 'maybe' | 'blurred' | 'closedEyes';
export type FileType = 'RAW' | 'JPEG';

export interface Photo {
  /** Unique photo id. First photo of a stack uses its image index; others 1_000_000 + image*1000 + k. */
  id: number;
  /** Grid position of the image (a stack counts once). */
  image: number;
  /** Position inside its duplicate stack (0 = first). */
  dup: number;
  /** Size of the stack this photo belongs to (1 = no duplicates). */
  stackSize: number;
  name: string;
  src: string;
  thumb: string;
  portrait: boolean;
  fileType: FileType;
  /** Fixed AI verdict (never changes after re-rating). */
  verdict: Verdict;
  /** AI star rating (shown once a cull has run). */
  aiRating: Rating;
  /** Number of faces (mock) and which people (indexes into PEOPLE) appear. */
  people: number[];
  faces: FaceInfo[];
  camera: string;
  lens: string;
  photographer: string;
}

export interface FaceInfo {
  person: number;
  eyesOpen: boolean;
  focus: 'sharp' | 'soft' | 'out';
  /** Face box in 0–1 photo coordinates. */
  box: { x: number; y: number; w: number; h: number };
}

export interface PhotoSet {
  key: string;
  /** Distinct pictures in this set. */
  distinct: number;
  /** Indexes (0-based) of portrait pictures. */
  portraits: number[];
}

export const PHOTO_SETS: Record<string, PhotoSet> = {
  wedding: { key: 'wedding', distinct: 36, portraits: [2, 7, 11, 15, 20, 26, 31] },
  travel: { key: 'travel', distinct: 34, portraits: [4, 9, 17, 25] },
  sample: { key: 'sample', distinct: 34, portraits: [1, 6, 13, 19, 28] },
};

export const PEOPLE = [
  'Mara', 'Eric', 'Priya', 'Jonah', 'Lena', 'Sam', 'Ava', 'Noah', 'Iris', 'Theo', 'Zoe', 'Kai',
];

export const CAMERAS = ['Canon EOS R5', 'Sony A7 IV', 'Nikon Z6 II'] as const;
export const LENSES = ['EF-M 15-45mm f/3.5-6.3', 'RF 50mm f/1.8', 'FE 24-70mm f/2.8 GM', 'FE 85mm f/1.4 GM'] as const;
export const PHOTOGRAPHERS = ['Juliana', 'Assistant'] as const;

/** Picture URL for picture `n` of a set. */
export function pictureUrl(set: string, n: number, portrait: boolean, w = 1600) {
  const h = Math.round(w / 1.5);
  return portrait ? `https://picsum.photos/seed/as-${set}-${n}/${h}/${w}` : `https://picsum.photos/seed/as-${set}-${n}/${w}/${h}`;
}

/** 28-step repeating AI verdict pattern (9 Selected, 6 Highlights, 7 Blurred, 5 Closed Eyes, 1 Maybe). */
const PATTERN: Verdict[] = [
  'selected', 'highlights', 'selected', 'blurred', 'closedEyes', 'selected', 'highlights',
  'blurred', 'selected', 'maybe', 'highlights', 'blurred', 'selected', 'closedEyes',
  'highlights', 'selected', 'blurred', 'closedEyes', 'selected', 'highlights', 'blurred',
  'selected', 'closedEyes', 'blurred', 'highlights', 'selected', 'closedEyes', 'blurred',
];
const VERDICT_RATING: Record<Verdict, Rating> = { selected: 5, highlights: 4, maybe: 0, blurred: 2, closedEyes: 1 };
const STACK_SIZES = [2, 2, 3, 3, 3, 4, 4, 5, 6, 7, 9];

export const dupId = (image: number, k: number) => (k === 0 ? image : 1_000_000 + image * 1000 + k);

/** Build the photos of an album with `total` photos from picture set `setKey`. */
export function generateAlbumPhotos(setKey: string, total: number, opts: { stacks?: boolean; prefix?: string } = {}): Photo[] {
  const set = PHOTO_SETS[setKey] ?? PHOTO_SETS.sample;
  const stacks = opts.stacks ?? total >= set.distinct;
  const photos: Photo[] = [];
  let image = 0;
  while (photos.length < total) {
    const h = hash(`${setKey}:${image}`);
    let size = stacks && h % 20 < 7 ? STACK_SIZES[h % STACK_SIZES.length] : 1;
    size = Math.min(size, total - photos.length);
    const pic = image % set.distinct;
    const portrait = set.portraits.includes(pic);
    const verdict = PATTERN[image % PATTERN.length];
    const baseNum = 3000 + image * 7 + (h % 5);
    const raw = h % 3 !== 0;
    const faceCount = setKey === 'travel' ? (pic === 3 ? 2 : 0) : 1 + (h % 4);
    const faces: FaceInfo[] = Array.from({ length: faceCount }, (_, f) => {
      const fh = hash(`${setKey}:${pic}:face:${f}`);
      return {
        person: fh % PEOPLE.length,
        eyesOpen: verdict === 'closedEyes' ? f !== 0 : fh % 7 !== 0,
        focus: verdict === 'blurred' ? 'out' : fh % 5 === 0 ? 'soft' : 'sharp',
        box: { x: 0.18 + (f * 0.22) % 0.6 + (fh % 10) / 100, y: 0.2 + (fh % 20) / 100, w: 0.12, h: 0.18 },
      };
    });
    for (let k = 0; k < size; k++) {
      const name = `${opts.prefix ?? 'DSC'}0${baseNum}${k ? `-${k + 1}` : ''}.${raw ? 'ARW' : 'JPG'}`;
      const aiRating: Rating = size > 1 ? (k === 0 ? 5 : (((hash(`${image}:${k}`) % 4) + 1) as Rating)) : VERDICT_RATING[verdict];
      photos.push({
        id: dupId(image, k),
        image,
        dup: k,
        stackSize: size,
        name,
        src: pictureUrl(setKey, pic, portrait, 1600),
        thumb: pictureUrl(setKey, pic, portrait, 480),
        portrait,
        fileType: raw ? 'RAW' : 'JPEG',
        verdict: size > 1 ? (k === 0 ? 'selected' : aiRating === 4 ? 'highlights' : aiRating === 3 ? 'maybe' : aiRating === 2 ? 'blurred' : 'closedEyes') : verdict,
        aiRating,
        people: [...new Set(faces.map((f) => f.person))],
        faces,
        camera: pick(CAMERAS, `${image}:cam`),
        lens: pick(LENSES, `${image}:lens`),
        photographer: pick(PHOTOGRAPHERS, `${image}:ph`),
      });
    }
    image++;
  }
  return photos;
}

/** Fake EXIF for the info card / histogram row. Stable per photo. */
export function metaFor(p: Photo) {
  const h = hash(p.id);
  return {
    shutter: pick(['1/250', '1/500', '1/125', '1/1000', '1/60'], h),
    aperture: pick(['f/1.8', 'f/2.8', 'f/4', 'f/5.6'], h >> 3),
    iso: pick(['ISO 100', 'ISO 200', 'ISO 400', 'ISO 800', 'ISO 1600'], h >> 5),
    focal: pick(['35mm', '50mm', '85mm', '24mm', '70mm'], h >> 7),
    time: `${(h % 12) + 1}:${String(h % 60).padStart(2, '0')} PM`,
    date: 'Oct 3, 2026',
    size: p.portrait ? '1707x2560' : '2560x1707',
    bytes: `${(18 + (h % 140) / 10).toFixed(1)} MB`,
  };
}

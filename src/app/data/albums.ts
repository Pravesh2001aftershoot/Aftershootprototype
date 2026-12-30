export type AlbumAction = 'cull' | 'edit' | 'continue';

export interface Album {
  name: string;
  photoCount: number;
  /** Picture set used for its photos. */
  set: string;
  cover: string;
  isNew?: boolean;
  tethered?: boolean;
  /** Tethered captures so far. */
  captures?: number;
  /** Section to open on. */
  section?: 'cull' | 'edit' | 'retouch';
}

export const BUNDLED_ALBUMS: Album[] = [
  { name: 'Seaside Wedding', photoCount: 144, set: 'wedding', cover: 'https://picsum.photos/seed/as-wedding-0/640/420' },
  { name: 'Hong Kong & New Zealand', photoCount: 140, set: 'travel', cover: 'https://picsum.photos/seed/as-travel-0/640/420' },
  { name: 'Sample Album', photoCount: 232, set: 'sample', cover: 'https://picsum.photos/seed/as-sample-0/640/420' },
];

export const GENRES = [
  { value: 'weddings', label: 'Weddings', icon: 'heart' },
  { value: 'engagements', label: 'Engagements', icon: 'diamond' },
  { value: 'portraits', label: 'Portraits & Headshots', icon: 'user-square' },
  { value: 'family', label: 'Family Portraits', icon: 'users-three' },
  { value: 'school-portrait', label: 'School Portrait', icon: 'graduation-cap' },
  { value: 'newborn', label: 'Newborn Photography', icon: 'baby' },
  { value: 'sports', label: 'Sports Photography', icon: 'soccer-ball' },
  { value: 'school-events', label: 'School Events', icon: 'confetti' },
  { value: 'boudoir', label: 'Boudoir Photography', icon: 'flower-lotus' },
  { value: 'other', label: 'Other', icon: 'dots-three' },
] as const;
export type Genre = (typeof GENRES)[number]['value'];

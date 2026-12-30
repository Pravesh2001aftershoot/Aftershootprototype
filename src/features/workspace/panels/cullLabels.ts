import type { Rating } from '../../../design-system';
import type { Verdict } from '../../../app/data/photos';
import type { ImageStatus } from '../../../app/store/filters';

export const VERDICT_LABEL: Record<Verdict, string> = {
  selected: 'Selected', highlights: 'Highlights', maybe: 'Maybe', blurred: 'Blurred', closedEyes: 'Closed Eyes',
};
/** Marker rating colour shown beside each verdict row. */
export const VERDICT_RATING: Record<Verdict, Rating> = { selected: 5, highlights: 4, maybe: 3, blurred: 2, closedEyes: 1 };
export const AI_SELECTIONS: Verdict[] = ['highlights', 'selected'];
export const FOR_REVIEW: Verdict[] = ['maybe', 'blurred', 'closedEyes'];

export const STATUS_LABEL: Record<ImageStatus, string> = {
  unmodified: 'Unmodified', edited: 'Edited', retouched: 'Retouched', distractionRemoved: 'Distraction Removed',
};

/** Colour tags, in menu order. Colours share the rating value. */
export const TAG_ORDER: Rating[] = [5, 4, 2, 3, 1, 0];

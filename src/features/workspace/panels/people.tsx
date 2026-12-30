import { Box } from '@mui/material';
import { p, t, textStyle, type L0Token } from '../../../design-system';
import { PEOPLE } from '../../../app/data/photos';

/** Decorative avatar colours (primitives are allowed for decoration with no semantic mapping). */
const PERSON_COLORS: L0Token[] = [
  'ui-color-rose-500', 'ui-color-sky-500', 'ui-color-amber-500', 'ui-color-emerald-500', 'ui-color-violet-500', 'ui-color-orange-500',
  'ui-color-teal-500', 'ui-color-pink-500', 'ui-color-indigo-500', 'ui-color-green-500', 'ui-color-fuchsia-500', 'ui-color-blue-500',
];

export const personColor = (i: number) => p(PERSON_COLORS[i % PERSON_COLORS.length]);
export const personName = (i: number) => PEOPLE[i % PEOPLE.length];

/** Round initials avatar standing in for a detected face. */
export function PersonAvatar({ person, size = 28, selected }: { person: number; size?: number; selected?: boolean }) {
  return (
    <Box
      aria-label={personName(person)}
      sx={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: personColor(person), color: t('ui-type-white'),
        ...textStyle(size >= 48 ? 'heading-16sb' : 'label-11m'),
        boxShadow: selected ? `0 0 0 2px ${t('ui-surface-1')}, 0 0 0 4px ${t('ui-edge-0')}` : `0 0 0 2px ${t('ui-surface-1')}`,
      }}
    >
      {personName(person).slice(0, 1)}
    </Box>
  );
}

import type { BadgeKind } from '@/components/moduls/Badge';
import type { ReactorSizeId, ReactorTypeId } from '@/types';

type BadgeSpec = { kind: BadgeKind; text?: string };

/** Позначки типів реакторів (CLAUDE.md, розділ 4, п. 5; docs/DOMAIN.md, 2.3). */
export const reactorTypeBadges: Record<ReactorTypeId, BadgeSpec[]> = {
  coveredLagoon: [{ kind: 'reference', text: '[1], [2]' }, { kind: 'needsCheck' }],
  plugFlow: [{ kind: 'reference', text: '[1], [2]' }],
  cstr: [{ kind: 'reference', text: '[1], [2]' }],
  fixedFilm: [{ kind: 'reference', text: '[1], [2]' }, { kind: 'notForSolid' }],
  dryFermentation: [{ kind: 'reference', text: '[1]' }, { kind: 'needsCheck' }],
};

/** Короткий опис типу для картки. */
export const reactorTypeNotes: Partial<Record<ReactorTypeId, string>> = {
  coveredLagoon: 'Джерела дуже різняться за HRT (40–60 проти 60–360 діб).',
  fixedFilm: 'Розрахований на рідкі стоки, не для твердого гною.',
  dryFermentation: 'HRT 2–3 доби підозріло мало — зазвичай тижні.',
};

/** Великий розмір — реактор зі статті [T]; малий і середній — припущення. */
export const reactorSizeBadges: Record<ReactorSizeId, BadgeSpec> = {
  small: { kind: 'assumption' },
  medium: { kind: 'assumption' },
  large: { kind: 'article', text: 'зі статті [T]' },
};

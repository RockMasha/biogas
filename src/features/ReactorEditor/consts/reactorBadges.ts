import type { BadgeKind } from '@/components/moduls/Badge';
import type { OperatingModeId, ReactorSizeId, ReactorTypeId } from '@/types';

type BadgeSpec = { kind: BadgeKind; text?: string };

/** Позначки типів реакторів (CLAUDE.md, розділ 4, п. 5; docs/DOMAIN.md, 2.3). */
export const reactorTypeBadges: Record<ReactorTypeId, BadgeSpec[]> = {
  coveredLagoon: [{ kind: 'reference', text: '[1], [2]' }],
  plugFlow: [{ kind: 'reference', text: '[1], [2]' }],
  cstr: [{ kind: 'reference', text: '[1], [2]' }],
  fixedFilm: [{ kind: 'reference', text: '[1], [2]' }, { kind: 'notForSolid' }],
  dryFermentation: [{ kind: 'reference', text: '[1]' }],
};

/** Короткий опис типу для картки. */
export const reactorTypeNotes: Partial<Record<ReactorTypeId, string>> = {
  fixedFilm: 'Розрахований на рідкі стоки, не для твердого гною.',
};

/** Позначки джерел режимів: k психро — [3], термо — [4]; мезо k = 1 — припущення. */
export const operatingModeBadges: Record<OperatingModeId, BadgeSpec[]> = {
  psychrophilic: [{ kind: 'reference', text: '[3], [5]' }],
  mesophilic: [{ kind: 'assumption', text: 'k — припущення' }],
  thermophilic: [{ kind: 'reference', text: '[4]' }],
};

/** Великий розмір — реактор зі статті [T]; дуже малий, малий і середній — припущення. */
export const reactorSizeBadges: Record<ReactorSizeId, BadgeSpec> = {
  extraSmall: { kind: 'assumption' },
  small: { kind: 'assumption' },
  medium: { kind: 'assumption' },
  large: { kind: 'article', text: 'зі статті [T]' },
};

/** Попередження для режиму без обігріву (психрофільного). */
export const UNHEATED_WARNING = 'Без обігріву: узимку реактор охолоне — модель цього не враховує.';

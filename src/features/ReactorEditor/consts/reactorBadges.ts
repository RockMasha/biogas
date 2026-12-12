import type { BadgeKind } from '@/components/moduls/Badge';
import type { OperatingModeId, ReactorSizeId, ReactorTypeId } from '@/types';

type BadgeSpec = { kind: BadgeKind; text?: string };

/** Позначки типів реакторів (CLAUDE.md, розділ 4, п. 5; docs/DOMAIN.md, 2.3). */
export const reactorTypeBadges: Record<ReactorTypeId, BadgeSpec[]> = {
  coveredLagoon: [],
  plugFlow: [],
  cstr: [],
  fixedFilm: [{ kind: 'notForSolid' }],
  dryFermentation: [],
};

/** Короткий опис типу для картки. */
export const reactorTypeNotes: Partial<Record<ReactorTypeId, string>> = {
  fixedFilm: 'Розрахований на рідкі стоки, не для твердого гною.',
};

/** Позначки режимів: мезо k = 1 — припущення. */
export const operatingModeBadges: Record<OperatingModeId, BadgeSpec[]> = {
  psychrophilic: [],
  mesophilic: [{ kind: 'assumption', text: 'k — припущення' }],
  thermophilic: [],
};

/** Великий розмір — реактор зі статті; дуже малий, малий і середній — припущення. */
export const reactorSizeBadges: Record<ReactorSizeId, BadgeSpec> = {
  extraSmall: { kind: 'assumption' },
  small: { kind: 'assumption' },
  medium: { kind: 'assumption' },
  large: { kind: 'article', text: 'зі статті' },
};

/** Попередження для режиму без обігріву (психрофільного). */
export const UNHEATED_WARNING = 'Без обігріву: узимку реактор охолоне — модель цього не враховує.';

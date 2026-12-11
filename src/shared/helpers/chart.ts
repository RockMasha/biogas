import { SERIES_COLORS, SERIES_OTHER_COLOR } from '@/shared/consts/chartColors';

// Підготовка даних для графіків (без формул моделі): розклад E, згортання категорій.

export type HeatSplit = {
  /** Частина E, що лишається фермам (≥ 0) */
  netKWh: number;
  /** Частина E, що йде на обігрів (не більше E) */
  heatingCoveredKWh: number;
  /** Обігрів, якого E не покриває (> 0, коли обігрів більший за виробництво) */
  heatingUncoveredKWh: number;
};

/** E = E_обігр + E_нетто для стовпчика «куди йде енергія». */
export const splitProducedEnergy = (producedKWh: number, heatingKWh: number): HeatSplit => {
  const covered = Math.min(heatingKWh, producedKWh);
  return {
    netKWh: Math.max(0, producedKWh - heatingKWh),
    heatingCoveredKWh: covered,
    heatingUncoveredKWh: Math.max(0, heatingKWh - producedKWh),
  };
};

/** Колір категорії за її фіксованою позицією; понад 6 — «Інші». */
export const seriesColorAt = (index: number): string => SERIES_COLORS[index] ?? SERIES_OTHER_COLOR;

export type CategorySlice = {
  id: string;
  name: string;
  value: number;
  color: string;
};

/**
 * Категорії з фіксованими кольорами; усе з позицією ≥ кількості кольорів
 * згортається в один сегмент «Інші» (без генерації нових відтінків).
 */
export const foldCategories = (
  items: readonly { id: string; name: string; value: number; order: number }[],
  otherLabel: string,
): CategorySlice[] => {
  const main: CategorySlice[] = [];
  let other = 0;
  for (const item of items) {
    if (item.order < SERIES_COLORS.length) {
      main.push({
        id: item.id,
        name: item.name,
        value: item.value,
        color: seriesColorAt(item.order),
      });
    } else {
      other += item.value;
    }
  }
  return other > 0
    ? [...main, { id: 'other', name: otherLabel, value: other, color: SERIES_OTHER_COLOR }]
    : main;
};

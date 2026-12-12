import { SEASON_IDS } from '@/shared/consts/dictionaries';
import type { Period, PeriodConstants, Season } from '@/types';

// Перерахунок річних величин на період (docs/DOMAIN.md, 1.5).

/** X_рік → X за період: рік — як є; місяць — / MONTHS · k; сезон — / (кількість сезонів) · k. */
export const toPeriod = (
  valuePerYear: number,
  period: Period,
  season: Season,
  constants: PeriodConstants,
): number => {
  const seasonFactor = constants.seasonFactors[season];
  switch (period) {
    case 'year':
      return valuePerYear;
    case 'month':
      return (valuePerYear / constants.monthsInYear) * seasonFactor;
    case 'season':
      return (valuePerYear / SEASON_IDS.length) * seasonFactor;
  }
};

/** Те саме для значень, яких може не бути (null → null). */
export const toPeriodOrNull = (
  valuePerYear: number | null,
  period: Period,
  season: Season,
  constants: PeriodConstants,
): number | null =>
  valuePerYear === null ? null : toPeriod(valuePerYear, period, season, constants);

export type SeasonDays = {
  season: Season;
  days: number;
};

/**
 * Доби кожного сезону в періоді (для обігріву, H3).
 * Рік — 4 сезони по DAYS_IN_YEAR / 4; сезон — DAYS_IN_YEAR / 4 вибраного сезону;
 * місяць — DAYS_IN_YEAR / MONTHS вибраного сезону.
 */
export const seasonDaysInPeriod = (
  period: Period,
  season: Season,
  constants: PeriodConstants,
): SeasonDays[] => {
  switch (period) {
    case 'year':
      return SEASON_IDS.map((s) => ({ season: s, days: constants.daysInYear / SEASON_IDS.length }));
    case 'month':
      return [{ season, days: constants.daysInYear / constants.monthsInYear }];
    case 'season':
      return [{ season, days: constants.daysInYear / SEASON_IDS.length }];
  }
};

/** Сезон, для якого показуємо Q: для року — зима (найбільші втрати), інакше — вибраний. */
export const displaySeason = (period: Period, season: Season): Season =>
  period === 'year' ? 'winter' : season;

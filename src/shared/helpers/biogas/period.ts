import type { Period, PeriodConstants, Season } from '@/types';

// Перерахунок річних величин на період (docs/DOMAIN.md, 1.5).

/** X_рік → X за період: рік — як є; місяць — / MONTHS · k; день — / DAYS · k. */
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
    case 'day':
      return (valuePerYear / constants.daysInYear) * seasonFactor;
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

/** Кількість зимових діб у періоді (для обігріву, H3). */
export const winterDaysInPeriod = (
  period: Period,
  season: Season,
  constants: PeriodConstants,
): number => {
  const daysInMonth = constants.daysInYear / constants.monthsInYear;
  switch (period) {
    case 'year':
      return constants.winterMonths * daysInMonth;
    case 'month':
      return season === 'winter' ? daysInMonth : 0;
    case 'day':
      return season === 'winter' ? 1 : 0;
  }
};

/** Чи рахується обігрів у вибраному періоді. */
export const isHeatingPeriod = (
  period: Period,
  season: Season,
  constants: PeriodConstants,
): boolean => winterDaysInPeriod(period, season, constants) > 0;

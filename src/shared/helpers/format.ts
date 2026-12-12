import { KWH_PER_MWH, PERCENT, W_PER_KW } from '@/shared/consts/units';
import type { Period } from '@/types';

// Єдине місце форматування чисел для UI: uk-UA, пробіли між розрядами, «—» для відсутніх значень.

export const EMPTY_VALUE = '—';
const LOCALE = 'uk-UA';
/** Крок між префіксами кіло → мега → гіга */
const PREFIX_STEP = 1000;

const formatters = new Map<number, Intl.NumberFormat>();
const getFormatter = (fractionDigits: number): Intl.NumberFormat => {
  const cached = formatters.get(fractionDigits);
  if (cached) return cached;
  const formatter = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  });
  formatters.set(fractionDigits, formatter);
  return formatter;
};

const isPresent = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** Скільки знаків після коми: великі числа — цілі, малі — точніше. */
const autoDigits = (value: number): number => {
  const abs = Math.abs(value);
  if (abs >= 100) return 0;
  if (abs >= 10) return 1;
  return 2;
};

export const formatNumber = (value: number | null | undefined, fractionDigits?: number): string =>
  isPresent(value) ? getFormatter(fractionDigits ?? autoDigits(value)).format(value) : EMPTY_VALUE;

export const formatInteger = (value: number | null | undefined): string => formatNumber(value, 0);

/** Суфікс одиниці періоду. */
export const periodSuffix: Record<Period, string> = {
  month: '/міс',
  season: '/сезон',
  year: '/рік',
};

const withUnit = (text: string, unit: string, period?: Period): string =>
  text === EMPTY_VALUE ? EMPTY_VALUE : `${text} ${unit}${period ? periodSuffix[period] : ''}`;

/** Вибір префікса: значення ділиться на 1000, поки ≥ 1000 і є наступна одиниця. */
const scaleWithUnits = (value: number, units: readonly string[]): [number, string] => {
  let scaled = value;
  let index = 0;
  while (Math.abs(scaled) >= PREFIX_STEP && index < units.length - 1) {
    scaled /= PREFIX_STEP;
    index += 1;
  }
  return [scaled, units[index] ?? ''];
};

const ENERGY_UNITS = ['кВт·год', 'МВт·год', 'ГВт·год'] as const;
const POWER_UNITS_FROM_W = ['Вт', 'кВт', 'МВт'] as const;

/** Число й одиниця окремо — для великих метрик, де одиниця дрібнішим шрифтом. */
export type FormattedParts = {
  value: string;
  unit: string;
};

const unitWithPeriod = (unit: string, period?: Period): string =>
  `${unit}${period ? periodSuffix[period] : ''}`;

export const energyParts = (kWh: number | null | undefined, period?: Period): FormattedParts => {
  if (!isPresent(kWh)) return { value: EMPTY_VALUE, unit: '' };
  const [scaled, unit] = scaleWithUnits(kWh, ENERGY_UNITS);
  return { value: formatNumber(scaled), unit: unitWithPeriod(unit, period) };
};

export const massParts = (tonnes: number | null | undefined, period?: Period): FormattedParts =>
  isPresent(tonnes)
    ? { value: formatNumber(tonnes), unit: unitWithPeriod('т', period) }
    : { value: EMPTY_VALUE, unit: '' };

export const percentParts = (percent: number | null | undefined): FormattedParts =>
  isPresent(percent)
    ? { value: formatNumber(percent, 0), unit: '%' }
    : { value: EMPTY_VALUE, unit: '' };

/** Одиниця енергії для заголовків таблиць (без числа). */
export const energyUnitLabel = (period: Period): string => unitWithPeriod(ENERGY_UNITS[0], period);

/** Енергія з автопрефіксом: кВт·год → МВт·год → ГВт·год. */
export const formatEnergy = (kWh: number | null | undefined, period?: Period): string => {
  if (!isPresent(kWh)) return EMPTY_VALUE;
  const [scaled, unit] = scaleWithUnits(kWh, ENERGY_UNITS);
  return withUnit(formatNumber(scaled), unit, period);
};

/** Потужність з Вт: Вт → кВт → МВт. */
export const formatPowerW = (watts: number | null | undefined): string => {
  if (!isPresent(watts)) return EMPTY_VALUE;
  const [scaled, unit] = scaleWithUnits(watts, POWER_UNITS_FROM_W);
  return withUnit(formatNumber(scaled), unit);
};

export const formatPowerKW = (kW: number | null | undefined): string =>
  isPresent(kW) ? formatPowerW(kW * W_PER_KW) : EMPTY_VALUE;

/** Маса гною, т (за період, якщо передано). */
export const formatMass = (tonnes: number | null | undefined, period?: Period): string =>
  withUnit(formatNumber(tonnes), 'т', period);

export const formatVolume = (m3: number | null | undefined): string =>
  withUnit(formatNumber(m3), 'м³');

export const formatArea = (m2: number | null | undefined): string =>
  withUnit(formatNumber(m2), 'м²');

export const formatDays = (days: number | null | undefined): string =>
  withUnit(formatNumber(days), 'діб');

/** Відсоток із числа у % (K = 87.3 → «87 %»). */
export const formatPercent = (percent: number | null | undefined, fractionDigits = 0): string =>
  isPresent(percent) ? `${formatNumber(percent, fractionDigits)} %` : EMPTY_VALUE;

/** Відсоток із частки 0–1 (0.873 → «87 %»). */
export const formatShare = (share: number | null | undefined, fractionDigits = 0): string =>
  isPresent(share) ? formatPercent(share * PERCENT, fractionDigits) : EMPTY_VALUE;

/** Енергія в МВт·год без автопрефікса (для формул і таблиць з фіксованою одиницею). */
export const kWhToMWh = (kWh: number): number => kWh / KWH_PER_MWH;

/** Частка 0–1 → «87» + «%». */
export const shareParts = (share: number | null | undefined): FormattedParts =>
  isPresent(share) ? percentParts(share * PERCENT) : { value: EMPTY_VALUE, unit: '' };

/** Потужність із Вт з автопрефіксом: число й одиниця окремо. */
export const powerParts = (watts: number | null | undefined): FormattedParts => {
  if (!isPresent(watts)) return { value: EMPTY_VALUE, unit: '' };
  const [scaled, unit] = scaleWithUnits(watts, POWER_UNITS_FROM_W);
  return { value: formatNumber(scaled), unit };
};

export const volumeParts = (m3: number | null | undefined): FormattedParts =>
  isPresent(m3) ? { value: formatNumber(m3), unit: 'м³' } : { value: EMPTY_VALUE, unit: '' };

/** Знаків після коми для продуктивності реактора (0,03–0,65 м³/(м³·добу)) */
const PRODUCTIVITY_DIGITS = 2;

/** Одиниця продуктивності: біогаз чи метан на 1 м³ реактора за добу. */
export const productivityUnit = (gas: 'biogas' | 'methane'): string =>
  gas === 'methane' ? 'м³ CH₄/(м³·добу)' : 'м³ біогазу/(м³·добу)';

export const productivityParts = (value: number | null | undefined): FormattedParts =>
  isPresent(value)
    ? { value: formatNumber(value, PRODUCTIVITY_DIGITS), unit: productivityUnit('methane') }
    : { value: EMPTY_VALUE, unit: '' };

/** Діапазон «0,03–0,15» або одне значення «≈ 0,48». */
export const formatRangeOrApprox = (min: number, max: number | null): string =>
  max === null
    ? `≈ ${formatNumber(min, PRODUCTIVITY_DIGITS)}`
    : `${formatNumber(min, PRODUCTIVITY_DIGITS)}–${formatNumber(max, PRODUCTIVITY_DIGITS)}`;

const plainFormatters = new Map<number, Intl.NumberFormat>();

/** Число без пробілів між розрядами (для CSV): «12345,6». */
export const formatPlain = (value: number | null | undefined, fractionDigits = 2): string => {
  if (!isPresent(value)) return '';
  let formatter = plainFormatters.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, {
      useGrouping: false,
      maximumFractionDigits: fractionDigits,
    });
    plainFormatters.set(fractionDigits, formatter);
  }
  return formatter.format(value);
};

/** Короткий формат енергії для осей графіків: «1,2 ГВт·год». */
export const formatEnergyAxis = (kWh: number): string => formatEnergy(kWh);

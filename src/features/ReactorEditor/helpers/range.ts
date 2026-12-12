import { EMPTY_VALUE, formatNumber } from '@/shared/helpers/format';

/** «15–30 діб», «від 18 %», «до 5 діб» або «—». */
export const formatRange = (min: number | null, max: number | null, unit: string): string => {
  if (min === null && max === null) return EMPTY_VALUE;
  if (max === null) return `від ${formatNumber(min)} ${unit}`;
  if (min === null) return `до ${formatNumber(max)} ${unit}`;
  return `${formatNumber(min)}–${formatNumber(max)} ${unit}`;
};

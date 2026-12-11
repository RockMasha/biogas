import type { AnimalIcon } from '@/types';

/** Іконки для власних видів (docs/REQUIREMENTS.md, розділ 3). */
export const CUSTOM_ICON_OPTIONS: readonly { icon: AnimalIcon; label: string }[] = [
  { icon: 'horse', label: 'Кінь' },
  { icon: 'rabbit', label: 'Кролик' },
  { icon: 'duck', label: 'Качка' },
  { icon: 'turkey', label: 'Індик' },
  { icon: 'goat', label: 'Коза' },
  { icon: 'cow', label: 'Корова' },
  { icon: 'pig', label: 'Свиня' },
  { icon: 'chicken', label: 'Курка' },
  { icon: 'sheep', label: 'Вівця' },
];

export type ManureUnit = 'tPerYear' | 'kgPerDay';

export const manureUnitLabels: Record<ManureUnit, string> = {
  tPerYear: 'т/рік',
  kgPerDay: 'кг/добу',
};

export const SOURCE_MAX_LENGTH = 200;
/** Знаків після коми для параметрів m, Y, φ у полях вводу */
export const PARAM_INPUT_DIGITS = 4;

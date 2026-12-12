// Налаштування інтерфейсу (не параметри моделі).

/** Крок слайдера HRT, діб — кратний усім межам і значенням за замовчуванням із .env */
export const HRT_SLIDER_STEP_DAYS = 0.25;

/** η — частка: слайдер у межах (0, 1] */
export const EFFICIENCY_SLIDER = { min: 0.01, max: 1, step: 0.01 } as const;

/** Крок поля E_потр, кВт·год/рік */
export const CONSUMPTION_INPUT_STEP_KWH = 1000;

export const NAME_MAX_LENGTH = 60;

/** Межі статусу K у таблиці (docs/REQUIREMENTS.md, розділ 6): ✅ ≥ 100 %, ⚠️ 50–99 %, ❌ < 50 % */
export const K_STATUS_THRESHOLDS = { ok: 100, warn: 50 } as const;

/** Скільки іконок тварин показувати на мініілюстрації картки */
export const CARD_ANIMAL_ICONS_MAX = 4;

/** Запас шкали енергії над найбільшою позначкою */
export const ENERGY_SCALE_HEADROOM = 1.1;

/** Відносна ширина ємності реактора на мініілюстрації за розміром */
export const REACTOR_ILLUSTRATION_SCALE = {
  extraSmall: 0.4,
  small: 0.55,
  medium: 0.75,
  large: 1,
} as const;

/** «Доміки»: найбільше іконок одного виду біля будиночка (кількість ∝ N) */
export const HOUSE_ICONS_MAX = 12;
/** «Доміки»: найбільше бульбашок у реакторі (∝ біогазу) */
export const REACTOR_BUBBLES_MAX = 8;

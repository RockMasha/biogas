export type ReactorTypeId = 'coveredLagoon' | 'plugFlow' | 'cstr' | 'fixedFilm' | 'dryFermentation';

export type ReactorSizeId = 'extraSmall' | 'small' | 'medium' | 'large';

/** Режим роботи реактора (docs/DOMAIN.md, 1.2 і 2.7). */
export type OperatingModeId = 'psychrophilic' | 'mesophilic' | 'thermophilic';

/** Сумісність типу й режиму: доступно / з попередженням / заблоковано в UI. */
export type ModeCompatibility = 'ok' | 'warn' | 'blocked';

export type ReactorId = string;

export type HrtRange = {
  minDays: number;
  maxDays: number;
  defaultDays: number;
};

/** Довідкова продуктивність режиму, м³/(м³·добу) — лише показ. */
export type ReferenceProductivity = {
  /** Що міряє довідка: біогаз чи метан */
  gas: 'biogas' | 'methane';
  min: number;
  /** null — одне значення (≈ min) */
  max: number | null;
};

export type OperatingMode = {
  id: OperatingModeId;
  /** Діапазон температур режиму, °C (показ) */
  tempMinC: number;
  tempMaxC: number;
  /** Tᵢ у формулі тепловтрат, °C */
  innerTempC: number;
  hrt: HrtRange;
  /** k — множник виходу метану відносно Y статті [A] */
  yieldFactor: number;
  /** Чи гріють реактор у цьому режимі (психро — ні) */
  heated: boolean;
  reference: ReferenceProductivity;
};

/** Тип реактора ([1], [2]). DM і OLR — лише для показу. */
export type ReactorType = {
  id: ReactorTypeId;
  dryMatterMinPercent: number;
  dryMatterMaxPercent: number | null;
  /** Органічне навантаження, кг ХСК/(м³·добу) */
  organicLoadMin: number | null;
  organicLoadMax: number | null;
  /** Винятки HRT для пари тип + режим (напр. мезо для витіснювального) */
  hrtOverrides: Partial<Record<OperatingModeId, HrtRange>>;
};

export type ReactorSize = {
  id: ReactorSizeId;
  diameterM: number;
  heightM: number;
};

export type Reactor = {
  id: ReactorId;
  name: string;
  typeId: ReactorTypeId;
  modeId: OperatingModeId;
  sizeId: ReactorSizeId;
  hrtDays: number;
};

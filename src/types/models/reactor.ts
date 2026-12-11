export type ReactorTypeId = 'coveredLagoon' | 'plugFlow' | 'cstr' | 'fixedFilm' | 'dryFermentation';

export type ReactorSizeId = 'small' | 'medium' | 'large';

export type ReactorId = string;

/** Тип реактора ([1], [2]). DM і OLR — лише для показу. */
export type ReactorType = {
  id: ReactorTypeId;
  hrtMinDays: number;
  hrtMaxDays: number;
  hrtDefaultDays: number;
  dryMatterMinPercent: number;
  dryMatterMaxPercent: number | null;
  /** Органічне навантаження, кг ХСК/(м³·добу) */
  organicLoadMin: number | null;
  organicLoadMax: number | null;
  /** Чи потрібен обігрів за таблицею типів */
  heated: boolean;
  /** Чи може користувач вмикати/вимикати обігрів (лише CSTR) */
  heatingToggleable: boolean;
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
  sizeId: ReactorSizeId;
  hrtDays: number;
  heated: boolean;
};

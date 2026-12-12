import type { AnimalParams, ArticleAnimalId } from './animal';
import type { Season } from './period';
import type {
  OperatingMode,
  OperatingModeId,
  ReactorSize,
  ReactorSizeId,
  ReactorType,
  ReactorTypeId,
} from './reactor';

/** Енергетика, [A] с. 4 */
export type EnergyConstants = {
  /** q — енергетична цінність метану, кВт·год/м³ */
  methaneEnergyKWhPerM3: number;
  /** η — електричний ККД когенератора */
  chpElectricEfficiency: number;
};

export type PeriodConstants = {
  daysInYear: number;
  monthsInYear: number;
  hoursInDay: number;
  /** k_сезон — поки всі = 1 */
  seasonFactors: Record<Season, number>;
};

/** Тепловтрати реактора, [T] */
export type HeatConstants = {
  /** Tₑ за сезонами, °C (весна/літо/осінь — припущення) */
  outdoorTempC: Record<Season, number>;
  groundTempC: number;
  /** Вт/(м²·К) */
  uCover: number;
  uWallAir: number;
  uWallGround: number;
  uFloor: number;
  coverAngleDeg: number;
  buriedDepthM: number;
};

export type SliderLimits = Record<ArticleAnimalId | 'custom', number>;

export type ModelConstants = {
  energy: EnergyConstants;
  period: PeriodConstants;
  heat: HeatConstants;
  /** ρ — густина гною, т/м³ (припущення) */
  manureDensityTPerM3: number;
  animalDefaults: Record<ArticleAnimalId, AnimalParams>;
  reactorTypes: Record<ReactorTypeId, ReactorType>;
  operatingModes: Record<OperatingModeId, OperatingMode>;
  reactorSizes: Record<ReactorSizeId, ReactorSize>;
  sliderMax: SliderLimits;
};

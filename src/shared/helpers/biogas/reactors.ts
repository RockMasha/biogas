import { DEG_PER_HALF_TURN } from '@/shared/consts/units';
import type { HeatConstants, Reactor, ReactorSize, ReactorType } from '@/types';

// Реактори: геометрія, пропускна здатність, розподіл гною (docs/DOMAIN.md, 1.2, R1–R11).

export type ReactorGeometry = {
  radiusM: number;
  volumeM3: number;
  coverAreaM2: number;
  wallAirAreaM2: number;
  wallGroundAreaM2: number;
  floorAreaM2: number;
};

const degToRad = (deg: number): number => (deg * Math.PI) / DEG_PER_HALF_TURN;

/** R1–R6: циліндр із конусним накриттям, частково заглиблений. */
export const reactorGeometry = (
  size: Pick<ReactorSize, 'diameterM' | 'heightM'>,
  heat: Pick<HeatConstants, 'coverAngleDeg' | 'buriedDepthM'>,
): ReactorGeometry => {
  const radiusM = size.diameterM / 2; // R1
  const circleArea = Math.PI * radiusM ** 2;
  const circumference = 2 * Math.PI * radiusM;
  const buried = Math.min(heat.buriedDepthM, size.heightM);
  return {
    radiusM,
    volumeM3: circleArea * size.heightM, // R2
    coverAreaM2: circleArea / Math.cos(degToRad(heat.coverAngleDeg)), // R3
    wallAirAreaM2: circumference * (size.heightM - buried), // R4
    wallGroundAreaM2: circumference * buried, // R5
    floorAreaM2: circleArea, // R6
  };
};

/** R7: M_max = V / HRT · ρ · DAYS_IN_YEAR, т/рік. HRT ≤ 0 → null. */
export const reactorCapacityTPerYear = (
  volumeM3: number,
  hrtDays: number,
  densityTPerM3: number,
  daysInYear: number,
): number | null => (hrtDays > 0 ? (volumeM3 / hrtDays) * densityTPerM3 * daysInYear : null);

/** Утримує HRT у межах типу реактора. */
export const clampHrtDays = (hrtDays: number, type: ReactorType): number =>
  Math.min(type.hrtMaxDays, Math.max(type.hrtMinDays, hrtDays));

/** Чи реактор реально обігрівається: за таблицею типу або перемикачем (CSTR). */
export const isReactorHeated = (reactor: Reactor, type: ReactorType): boolean =>
  type.heatingToggleable ? reactor.heated : type.heated;

export type ReactorLoadInput = {
  volumeM3: number;
  capacityTPerYear: number | null;
};

export type ReactorLoad = {
  /** M_r — надходить у реактор, т/рік */
  inflowTPerYear: number;
  /** M_оброб,r — реально перероблено, т/рік */
  processedTPerYear: number;
  /** M_r − M_оброб,r — не вмістилось, т/рік */
  surplusTPerYear: number;
  /** M_r / M_max,r (частка, може бути > 1); M_max = 0 → null */
  loadShare: number | null;
};

export type ManureDistribution = {
  reactors: ReactorLoad[];
  /** R10 */
  processedTPerYear: number;
  /** R11 */
  surplusTPerYear: number;
};

/** R8–R11: розподіл гною пропорційно обʼєму реакторів. */
export const distributeManure = (
  totalManureTPerYear: number,
  reactors: readonly ReactorLoadInput[],
): ManureDistribution => {
  const totalVolume = reactors.reduce((sum, r) => sum + r.volumeM3, 0);
  const loads = reactors.map((reactor): ReactorLoad => {
    const inflow = totalVolume > 0 ? (totalManureTPerYear * reactor.volumeM3) / totalVolume : 0; // R8
    const capacity = reactor.capacityTPerYear ?? 0;
    const processed = Math.min(inflow, capacity); // R9
    return {
      inflowTPerYear: inflow,
      processedTPerYear: processed,
      surplusTPerYear: inflow - processed,
      loadShare: capacity > 0 ? inflow / capacity : null,
    };
  });
  const processed = loads.reduce((sum, r) => sum + r.processedTPerYear, 0);
  // R11: M_надл = M − M_оброб. Рахуємо через суму надлишків реакторів, щоб уникнути
  // похибки округлення (Σ M_r ≈ M); без реакторів увесь гній — надлишок.
  const surplus =
    totalVolume > 0 ? loads.reduce((sum, r) => sum + r.surplusTPerYear, 0) : totalManureTPerYear;
  return {
    reactors: loads,
    processedTPerYear: processed,
    surplusTPerYear: surplus,
  };
};

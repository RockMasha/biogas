import { W_PER_KW } from '@/shared/consts/units';
import type { HeatConstants } from '@/types';
import type { ReactorGeometry } from './reactors';

// Тепловтрати реактора взимку, [T] (docs/DOMAIN.md, 1.3, H1–H3).

export type HeatLossBreakdown = {
  coverW: number;
  wallAirW: number;
  wallGroundW: number;
  floorW: number;
  totalW: number;
  /** Частка накриття у втратах; totalW = 0 → null */
  coverShare: number | null;
};

const zeroLoss: HeatLossBreakdown = {
  coverW: 0,
  wallAirW: 0,
  wallGroundW: 0,
  floorW: 0,
  totalW: 0,
  coverShare: null,
};

/** H1: Q_r = Σ U·A·ΔT; для реактора без обігріву Q_r = 0 (H2). */
export const reactorHeatLossW = (
  geometry: ReactorGeometry,
  heat: HeatConstants,
  heated: boolean,
): HeatLossBreakdown => {
  if (!heated) return zeroLoss;
  const deltaAir = heat.innerTempC - heat.winterOutdoorTempC;
  const deltaGround = heat.innerTempC - heat.groundTempC;
  const coverW = heat.uCover * geometry.coverAreaM2 * deltaAir;
  const wallAirW = heat.uWallAir * geometry.wallAirAreaM2 * deltaAir;
  const wallGroundW = heat.uWallGround * geometry.wallGroundAreaM2 * deltaGround;
  const floorW = heat.uFloor * geometry.floorAreaM2 * deltaGround;
  const totalW = coverW + wallAirW + wallGroundW + floorW;
  return {
    coverW,
    wallAirW,
    wallGroundW,
    floorW,
    totalW,
    coverShare: totalW > 0 ? coverW / totalW : null,
  };
};

/** H3: E_обігр = Q / 1000 · HOURS_IN_DAY · зимові доби, кВт·год. */
export const heatingEnergyKWh = (
  heatLossW: number,
  hoursInDay: number,
  winterDays: number,
): number => (heatLossW / W_PER_KW) * hoursInDay * winterDays;

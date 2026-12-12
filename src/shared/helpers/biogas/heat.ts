import { W_PER_KW } from '@/shared/consts/units';
import type { HeatConstants } from '@/types';
import type { ReactorGeometry } from './reactors';

// Тепловтрати реактора, [T] (docs/DOMAIN.md, 1.3, H1–H3).
// Tᵢ — з режиму реактора, Tₑ — сезонна; обігрів рахуємо в усі сезони.

export type HeatLossBreakdown = {
  coverW: number;
  wallAirW: number;
  wallGroundW: number;
  floorW: number;
  totalW: number;
  /** Частка накриття у втратах; totalW = 0 → null */
  coverShare: number | null;
};

/** Реактор без обігріву (психрофільний режим): Q = 0. */
export const NO_HEAT_LOSS: HeatLossBreakdown = {
  coverW: 0,
  wallAirW: 0,
  wallGroundW: 0,
  floorW: 0,
  totalW: 0,
  coverShare: null,
};

/**
 * H1: Q_r = Σ U·A·ΔT при Tᵢ режиму й Tₑ сезону.
 * Якщо Tᵢ ≤ Tₑ, доданки з повітрям = 0 (не відʼємні). Без обігріву — NO_HEAT_LOSS (H2).
 */
export const reactorHeatLossW = (
  geometry: ReactorGeometry,
  heat: Pick<HeatConstants, 'groundTempC' | 'uCover' | 'uWallAir' | 'uWallGround' | 'uFloor'>,
  innerTempC: number,
  outdoorTempC: number,
): HeatLossBreakdown => {
  const deltaAir = Math.max(0, innerTempC - outdoorTempC);
  const deltaGround = Math.max(0, innerTempC - heat.groundTempC);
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

/** H3 (один сезон): Q_s / 1000 · HOURS_IN_DAY · доби сезону в періоді, кВт·год. */
export const heatingEnergyKWh = (heatLossW: number, hoursInDay: number, days: number): number =>
  (heatLossW / W_PER_KW) * hoursInDay * days;

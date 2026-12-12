import { PERCENT } from '@/shared/consts/units';

// Енергія системи, нетто та самозабезпечення (docs/DOMAIN.md, 1.2 R12–R13, 1.4 N1–N2).

/** R12: E_r = M_оброб,r · e_сум · k_r. Без гною (e_сум = null) — 0. */
export const producedEnergyKWh = (
  processedManureT: number,
  mixKWhPerT: number | null,
  yieldFactor: number,
): number => (mixKWhPerT === null ? 0 : processedManureT * mixKWhPerT * yieldFactor);

export type ReactorCapacityInput = {
  capacityT: number | null;
  /** k_r — множник режиму */
  yieldFactor: number;
};

/** R13: E_max = Σ M_max,r · e_сум · k_r. Без гною суміш невідома → null. */
export const maxEnergyKWh = (
  reactors: readonly ReactorCapacityInput[],
  mixKWhPerT: number | null,
): number | null => {
  if (mixKWhPerT === null) return null;
  return reactors.reduce((sum, r) => sum + (r.capacityT ?? 0) * mixKWhPerT * r.yieldFactor, 0);
};

/** N1: E_нетто = E − E_обігр. */
export const netEnergyKWh = (producedKWh: number, heatingKWh: number): number =>
  producedKWh - heatingKWh;

export type SelfSufficiency = {
  /** K, %; E_потр = 0 → null */
  percent: number | null;
  /** E_нетто < 0 → K = 0 і попередження «обігрів забирає всю енергію» */
  heatingExceedsProduction: boolean;
};

/** N2: K = E_нетто / E_потр · 100 %; E_нетто < 0 → K = 0. */
export const selfSufficiency = (netKWh: number, demandKWh: number): SelfSufficiency => {
  const heatingExceedsProduction = netKWh < 0;
  if (demandKWh <= 0) return { percent: null, heatingExceedsProduction };
  return {
    percent: heatingExceedsProduction ? 0 : (netKWh / demandKWh) * PERCENT,
    heatingExceedsProduction,
  };
};

/** Частка a/b; b = 0 → null. */
export const safeRatio = (numerator: number, denominator: number): number | null =>
  denominator !== 0 ? numerator / denominator : null;

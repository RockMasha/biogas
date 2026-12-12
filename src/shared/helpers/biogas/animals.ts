import { KG_PER_TONNE } from '@/shared/consts/units';
import type { AnimalCounts, AnimalKind, AnimalParams, EnergyConstants } from '@/types';

// Тварини → гній → енергія (docs/DOMAIN.md, 1.1, формули F1–F4).

export type HerdEntry = {
  kind: AnimalKind;
  /** N — кількість голів */
  count: number;
};

/** Перетворення m з кг/добу на т/рік: m [т/рік] = m [кг/добу] · DAYS_IN_YEAR / 1000. */
export const manureKgPerDayToTPerYear = (kgPerDay: number, daysInYear: number): number =>
  (kgPerDay * daysInYear) / KG_PER_TONNE;

/** Зворотне перетворення для поля вводу (т/рік → кг/добу). */
export const manureTPerYearToKgPerDay = (tPerYear: number, daysInYear: number): number =>
  (tPerYear * KG_PER_TONNE) / daysInYear;

/** Список (вид, N) з лічильників тварин; невідомі id та N ≤ 0 пропускаються. */
export const buildHerd = (counts: AnimalCounts, catalog: readonly AnimalKind[]): HerdEntry[] =>
  catalog.map((kind) => ({ kind, count: counts[kind.id] ?? 0 })).filter((entry) => entry.count > 0);

/** Сумує поголівʼя кількох ферм за видами. */
export const sumAnimalCounts = (countsList: readonly AnimalCounts[]): AnimalCounts => {
  const total: AnimalCounts = {};
  for (const counts of countsList) {
    for (const [id, count] of Object.entries(counts)) {
      total[id] = (total[id] ?? 0) + count;
    }
  }
  return total;
};

/** Nᵢ·mᵢ — гній одного виду, т/рік. */
export const kindManureTPerYear = (count: number, params: AnimalParams): number =>
  count * params.manureTPerYear;

/** Nᵢ·mᵢ·Yᵢ — біогаз одного виду, м³/рік. */
export const kindBiogasM3PerYear = (count: number, params: AnimalParams): number =>
  kindManureTPerYear(count, params) * params.biogasM3PerT;

/** Nᵢ·mᵢ·Yᵢ·φᵢ — метан одного виду, м³/рік. */
export const kindMethaneM3PerYear = (count: number, params: AnimalParams): number =>
  kindBiogasM3PerYear(count, params) * params.methaneShare;

/** F1: M = Σ Nᵢ·mᵢ, т/рік. */
export const herdManureTPerYear = (herd: readonly HerdEntry[]): number =>
  herd.reduce((sum, { kind, count }) => sum + kindManureTPerYear(count, kind), 0);

/** F2: V_b = Σ Nᵢ·mᵢ·Yᵢ, м³/рік. */
export const herdBiogasM3PerYear = (herd: readonly HerdEntry[]): number =>
  herd.reduce((sum, { kind, count }) => sum + kindBiogasM3PerYear(count, kind), 0);

/** F3: V_CH4 = Σ Nᵢ·mᵢ·Yᵢ·φᵢ, м³/рік. */
export const herdMethaneM3PerYear = (herd: readonly HerdEntry[]): number =>
  herd.reduce((sum, { kind, count }) => sum + kindMethaneM3PerYear(count, kind), 0);

/** F4: E_повн = V_CH4 · q · η, кВт·год/рік. */
export const methaneToElectricityKWh = (methaneM3: number, energy: EnergyConstants): number =>
  methaneM3 * energy.methaneEnergyKWhPerM3 * energy.chpElectricEfficiency;

/** e_сум = E_повн / M, кВт·год на 1 т суміші; M = 0 → null. */
export const mixEnergyKWhPerT = (
  fullElectricityKWhPerYear: number,
  manureTPerYear: number,
): number | null => (manureTPerYear > 0 ? fullElectricityKWhPerYear / manureTPerYear : null);

export type HerdTotals = {
  manureTPerYear: number;
  biogasM3PerYear: number;
  methaneM3PerYear: number;
  fullElectricityKWhPerYear: number;
  mixEnergyKWhPerT: number | null;
  /** Метан на 1 т суміші, м³/т (для продуктивності реактора); M = 0 → null */
  mixMethaneM3PerT: number | null;
};

export const herdTotals = (herd: readonly HerdEntry[], energy: EnergyConstants): HerdTotals => {
  const manure = herdManureTPerYear(herd);
  const methane = herdMethaneM3PerYear(herd);
  const full = methaneToElectricityKWh(methane, energy);
  return {
    manureTPerYear: manure,
    biogasM3PerYear: herdBiogasM3PerYear(herd),
    methaneM3PerYear: methane,
    fullElectricityKWhPerYear: full,
    mixEnergyKWhPerT: mixEnergyKWhPerT(full, manure),
    mixMethaneM3PerT: manure > 0 ? methane / manure : null,
  };
};

import { PERCENT } from '@/shared/consts/units';
import type {
  AllocationMode,
  AnimalKind,
  AnimalKindId,
  Farm,
  FarmId,
  ModelConstants,
  Period,
  Reactor,
  ReactorId,
  ReactorSizeId,
  ReactorTypeId,
  Season,
} from '@/types';
import {
  buildHerd,
  herdMethaneM3PerYear,
  herdTotals,
  kindManureTPerYear,
  kindMethaneM3PerYear,
  sumAnimalCounts,
} from './animals';
import {
  maxEnergyKWh,
  netEnergyKWh,
  producedEnergyKWh,
  safeRatio,
  selfSufficiency,
} from './energy';
import { heatingEnergyKWh, reactorHeatLossW, type HeatLossBreakdown } from './heat';
import { isHeatingPeriod, toPeriod, toPeriodOrNull, winterDaysInPeriod } from './period';
import {
  distributeManure,
  isReactorHeated,
  reactorCapacityTPerYear,
  reactorGeometry,
  type ReactorGeometry,
} from './reactors';

// Система з кількох господарств і реакторів (docs/DOMAIN.md, 1.6).
// Усе рахується в річних одиницях, на період перераховується лише через period.ts.

// ---------- Розподіл енергії між фермами (S4–S6) ----------

export type AllocationFarmInput = {
  demandKWh: number;
  /** sⱼ — частка внеску за метаном; null, якщо в системі немає метану */
  share: number | null;
};

export type AllocationFarmResult = {
  /** Скільки енергії припадає на ферму */
  allocatedKWh: number;
  /** Скільки ферма спожила (≤ E_потр,j) */
  usedKWh: number;
  /** Що ферма віддає в мережу */
  exportedKWh: number;
  /** Kⱼ, %; E_потр,j = 0 → null */
  selfSufficiencyPercent: number | null;
};

export type AllocationResult = {
  farms: AllocationFarmResult[];
  /** Усе, що пішло в мережу; Σ usedKWh + gridExportKWh = max(0, E_sys) */
  gridExportKWh: number;
};

/** S4: sⱼ = метан ферми / метан системи; немає метану → null. */
export const farmShares = (farmMethane: readonly number[]): (number | null)[] => {
  const total = farmMethane.reduce((sum, m) => sum + m, 0);
  return farmMethane.map((m) => safeRatio(m, total));
};

/** Розподіл E_sys між фермами: proportional або needs-first (спільний котел). */
export const allocateEnergy = (
  systemKWh: number,
  farms: readonly AllocationFarmInput[],
  mode: AllocationMode,
): AllocationResult => {
  // Відʼємна нетто-енергія (обігрів > виробництва) — фермам нічого не дістається.
  const available = Math.max(0, systemKWh);

  if (mode === 'proportional') {
    const results = farms.map(({ demandKWh, share }): AllocationFarmResult => {
      const allocated = (share ?? 0) * available;
      const used = Math.min(allocated, demandKWh);
      return {
        allocatedKWh: allocated,
        usedKWh: used,
        exportedKWh: allocated - used,
        selfSufficiencyPercent: demandKWh > 0 ? (allocated / demandKWh) * PERCENT : null,
      };
    });
    const used = results.reduce((sum, f) => sum + f.usedKWh, 0);
    return { farms: results, gridExportKWh: available - used };
  }

  const totalDemand = farms.reduce((sum, f) => sum + f.demandKWh, 0);
  const coverage = totalDemand > 0 ? Math.min(1, available / totalDemand) : 0;
  const results = farms.map(({ demandKWh }): AllocationFarmResult => {
    const used = demandKWh * coverage;
    return {
      allocatedKWh: used,
      usedKWh: used,
      exportedKWh: 0,
      selfSufficiencyPercent: demandKWh > 0 ? coverage * PERCENT : null,
    };
  });
  const used = results.reduce((sum, f) => sum + f.usedKWh, 0);
  return { farms: results, gridExportKWh: available - used };
};

// ---------- Повна симуляція ----------

export type SystemInput = {
  farms: readonly Farm[];
  catalog: readonly AnimalKind[];
  reactors: readonly Reactor[];
  period: Period;
  season: Season;
  allocation: AllocationMode;
  constants: ModelConstants;
};

export type ReactorResult = {
  id: ReactorId;
  name: string;
  typeId: ReactorTypeId;
  sizeId: ReactorSizeId;
  hrtDays: number;
  heated: boolean;
  geometry: ReactorGeometry;
  /** Тепловтрати при зимовій температурі (для показу, незалежно від сезону) */
  winterHeatLoss: HeatLossBreakdown;
  /** Далі — у одиницях вибраного періоду */
  capacityT: number | null;
  inflowT: number;
  processedT: number;
  surplusT: number;
  loadShare: number | null;
  producedKWh: number;
  heatingKWh: number;
};

export type FarmResult = {
  id: FarmId;
  name: string;
  color: string;
  manureT: number;
  methaneShare: number | null;
  /** sⱼ · E — внесок ферми у вироблену енергію */
  contributionKWh: number;
  demandKWh: number;
} & AllocationFarmResult;

export type SpeciesResult = {
  kindId: AnimalKindId;
  count: number;
  manureT: number;
  methaneShare: number | null;
  /** Частка виду · E */
  contributionKWh: number;
};

export type SystemWarnings = {
  noAnimals: boolean;
  noReactors: boolean;
  /** M_надл > 0 — гній не вміщається в реактори */
  manureSurplus: boolean;
  /** E_нетто < 0 — обігрів забирає всю енергію */
  heatingExceedsProduction: boolean;
  /** У системі є реактор з фіксованою плівкою (не для твердого гною) */
  liquidOnlyReactor: boolean;
};

export type SystemTotals = {
  /** e_сум, кВт·год/т (не залежить від періоду) */
  mixKWhPerT: number | null;
  manureT: number;
  processedT: number;
  surplusManureT: number;
  /** E_повн — якби весь гній переробили */
  fullElectricityKWh: number;
  /** E_повн за рік — для формули F4 у панелі формул */
  fullElectricityKWhPerYear: number;
  producedKWh: number;
  maxKWh: number | null;
  heatingKWh: number;
  netKWh: number;
  demandKWh: number;
  selfSufficiencyPercent: number | null;
  /** S5 */
  gridSurplusKWh: number;
  /** S6 */
  deficitKWh: number;
  /** Скільки реально пішло в мережу за вибраним розподілом */
  gridExportKWh: number;
};

export type SystemResult = {
  period: Period;
  season: Season;
  heatingActive: boolean;
  winterDays: number;
  totals: SystemTotals;
  reactors: ReactorResult[];
  farms: FarmResult[];
  species: SpeciesResult[];
  warnings: SystemWarnings;
};

/** Тип, що розрахований лише на рідкі стоки (docs/DOMAIN.md, 2.3). */
const LIQUID_ONLY_TYPE: ReactorTypeId = 'fixedFilm';

export const simulateSystem = (input: SystemInput): SystemResult => {
  const { farms, catalog, reactors, period, season, allocation, constants } = input;
  const { energy, heat, reactorTypes, reactorSizes } = constants;
  const periodConstants = constants.period;
  const p = (valuePerYear: number) => toPeriod(valuePerYear, period, season, periodConstants);

  // --- Тварини (F1–F4) ---
  const systemCounts = sumAnimalCounts(farms.map((f) => f.animals));
  const systemHerd = buildHerd(systemCounts, catalog);
  const herd = herdTotals(systemHerd, energy);

  // --- Реактори (R1–R11) ---
  const reactorData = reactors.map((reactor) => {
    const type = reactorTypes[reactor.typeId];
    const geometry = reactorGeometry(reactorSizes[reactor.sizeId], heat);
    const heated = isReactorHeated(reactor, type);
    return {
      reactor,
      geometry,
      heated,
      capacityTPerYear: reactorCapacityTPerYear(
        geometry.volumeM3,
        reactor.hrtDays,
        constants.manureDensityTPerM3,
        periodConstants.daysInYear,
      ),
      winterHeatLoss: reactorHeatLossW(geometry, heat, heated),
    };
  });

  const distribution = distributeManure(
    herd.manureTPerYear,
    reactorData.map((r) => ({
      volumeM3: r.geometry.volumeM3,
      capacityTPerYear: r.capacityTPerYear,
    })),
  );

  // --- Енергія (R12, R13) у річних одиницях ---
  const producedKWhPerYear = producedEnergyKWh(
    distribution.processedTPerYear,
    herd.mixEnergyKWhPerT,
  );
  const maxKWhPerYear = maxEnergyKWh(
    reactorData.map((r) => r.capacityTPerYear),
    herd.mixEnergyKWhPerT,
  );

  // --- Обігрів (H1–H3) — одразу за період, бо залежить від сезону ---
  const winterDays = winterDaysInPeriod(period, season, periodConstants);
  const reactorResults = reactorData.map((data, index): ReactorResult => {
    const load = distribution.reactors[index];
    const inflow = load?.inflowTPerYear ?? 0;
    const processed = load?.processedTPerYear ?? 0;
    return {
      id: data.reactor.id,
      name: data.reactor.name,
      typeId: data.reactor.typeId,
      sizeId: data.reactor.sizeId,
      hrtDays: data.reactor.hrtDays,
      heated: data.heated,
      geometry: data.geometry,
      winterHeatLoss: data.winterHeatLoss,
      capacityT: toPeriodOrNull(data.capacityTPerYear, period, season, periodConstants),
      inflowT: p(inflow),
      processedT: p(processed),
      surplusT: p(load?.surplusTPerYear ?? 0),
      loadShare: load?.loadShare ?? null,
      producedKWh: p(producedEnergyKWh(processed, herd.mixEnergyKWhPerT)),
      heatingKWh: heatingEnergyKWh(
        data.winterHeatLoss.totalW,
        periodConstants.hoursInDay,
        winterDays,
      ),
    };
  });

  // --- Нетто і K (N1, N2, S1–S3) за період ---
  const producedKWh = p(producedKWhPerYear);
  const heatingKWh = reactorResults.reduce((sum, r) => sum + r.heatingKWh, 0);
  const netKWh = netEnergyKWh(producedKWh, heatingKWh);
  const demandKWh = p(farms.reduce((sum, f) => sum + f.consumptionKWhPerYear, 0));
  const sufficiency = selfSufficiency(netKWh, demandKWh);

  // --- Ферми (S4) і розподіл енергії ---
  const farmMethane = farms.map((farm) => herdMethaneM3PerYear(buildHerd(farm.animals, catalog)));
  const shares = farmShares(farmMethane);
  const farmDemands = farms.map((farm) => p(farm.consumptionKWhPerYear));
  const allocationResult = allocateEnergy(
    netKWh,
    farms.map((_, i) => ({ demandKWh: farmDemands[i] ?? 0, share: shares[i] ?? null })),
    allocation,
  );

  const farmResults = farms.map((farm, i): FarmResult => {
    const share = shares[i] ?? null;
    const farmHerd = buildHerd(farm.animals, catalog);
    const allocated = allocationResult.farms[i];
    return {
      id: farm.id,
      name: farm.name,
      color: farm.color,
      manureT: p(farmHerd.reduce((sum, e) => sum + kindManureTPerYear(e.count, e.kind), 0)),
      methaneShare: share,
      contributionKWh: (share ?? 0) * producedKWh,
      demandKWh: farmDemands[i] ?? 0,
      allocatedKWh: allocated?.allocatedKWh ?? 0,
      usedKWh: allocated?.usedKWh ?? 0,
      exportedKWh: allocated?.exportedKWh ?? 0,
      selfSufficiencyPercent: allocated?.selfSufficiencyPercent ?? null,
    };
  });

  // --- Внесок видів тварин ---
  const species = systemHerd.map(({ kind, count }): SpeciesResult => {
    const share = safeRatio(kindMethaneM3PerYear(count, kind), herd.methaneM3PerYear);
    return {
      kindId: kind.id,
      count,
      manureT: p(kindManureTPerYear(count, kind)),
      methaneShare: share,
      contributionKWh: (share ?? 0) * producedKWh,
    };
  });

  const surplusManureT = p(distribution.surplusTPerYear);

  return {
    period,
    season,
    heatingActive: isHeatingPeriod(period, season, periodConstants),
    winterDays,
    totals: {
      mixKWhPerT: herd.mixEnergyKWhPerT,
      manureT: p(herd.manureTPerYear),
      processedT: p(distribution.processedTPerYear),
      surplusManureT,
      fullElectricityKWh: p(herd.fullElectricityKWhPerYear),
      fullElectricityKWhPerYear: herd.fullElectricityKWhPerYear,
      producedKWh,
      maxKWh: toPeriodOrNull(maxKWhPerYear, period, season, periodConstants),
      heatingKWh,
      netKWh,
      demandKWh,
      selfSufficiencyPercent: sufficiency.percent,
      gridSurplusKWh: Math.max(0, netKWh - demandKWh),
      deficitKWh: Math.max(0, demandKWh - netKWh),
      gridExportKWh: allocationResult.gridExportKWh,
    },
    reactors: reactorResults,
    farms: farmResults,
    species,
    warnings: {
      noAnimals: herd.manureTPerYear <= 0,
      noReactors: reactors.length === 0,
      manureSurplus: surplusManureT > 0,
      heatingExceedsProduction: sufficiency.heatingExceedsProduction,
      liquidOnlyReactor: reactors.some((r) => r.typeId === LIQUID_ONLY_TYPE),
    },
  };
};

export type ReactorTotals = {
  volumeM3: number;
  /** null, якщо жоден реактор не має пропускної здатності */
  capacityT: number | null;
  inflowT: number;
  processedT: number;
  surplusT: number;
  /** Σ M_r / Σ M_max */
  loadShare: number | null;
  heatLossW: number;
  heatingKWh: number;
};

/** Підсумковий рядок таблиці реакторів. */
export const sumReactorResults = (reactors: readonly ReactorResult[]): ReactorTotals => {
  const sum = (pick: (r: ReactorResult) => number) => reactors.reduce((acc, r) => acc + pick(r), 0);
  const capacity = sum((r) => r.capacityT ?? 0);
  const inflow = sum((r) => r.inflowT);
  return {
    volumeM3: sum((r) => r.geometry.volumeM3),
    capacityT: reactors.length > 0 ? capacity : null,
    inflowT: inflow,
    processedT: sum((r) => r.processedT),
    surplusT: sum((r) => r.surplusT),
    loadShare: safeRatio(inflow, capacity),
    heatLossW: sum((r) => r.winterHeatLoss.totalW),
    heatingKWh: sum((r) => r.heatingKWh),
  };
};

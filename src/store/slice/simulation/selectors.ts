import { createSelector } from '@reduxjs/toolkit';
import { REACTOR_SIZE_IDS } from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import { NO_HEAT_LOSS, reactorHeatLossW } from '@/shared/helpers/biogas/heat';
import { reactorGeometry } from '@/shared/helpers/biogas/reactors';
import { simulateSystem, sumReactorResults } from '@/shared/helpers/biogas/system';
import type { ScenarioParts } from '@/shared/helpers/scenario';
import type {
  AnimalKindId,
  FarmId,
  ModelConstants,
  OperatingModeId,
  ReactorId,
  SystemView,
} from '@/types';
import type { AnimalCatalogState } from '../animalCatalog/animalCatalogSlice';
import { selectAnimalKinds } from '../animalCatalog/selectors';
import type { FarmsState } from '../farms/farmsSlice';
import { selectFarms } from '../farms/selectors';
import type { ReactorsState } from '../reactors/reactorsSlice';
import { selectReactors } from '../reactors/selectors';
import type { SimulationState } from './simulationSlice';

type State = {
  simulation: SimulationState;
  farms: FarmsState;
  reactors: ReactorsState;
  animalCatalog: AnimalCatalogState;
};

export const selectPeriod = (state: State) => state.simulation.period;
export const selectSeason = (state: State) => state.simulation.season;
export const selectAllocation = (state: State) => state.simulation.allocation;
export const selectEfficiencyOverride = (state: State) => state.simulation.efficiencyOverride;

/** Константи моделі з урахуванням η, заданого користувачем. */
export const selectModelConstants = createSelector(
  [selectEfficiencyOverride],
  (efficiency): ModelConstants =>
    efficiency === null
      ? env
      : { ...env, energy: { ...env.energy, chpElectricEfficiency: efficiency } },
);

/** Повний результат симуляції системи у вибраному періоді. */
export const selectSystemResult = createSelector(
  [
    selectFarms,
    selectAnimalKinds,
    selectReactors,
    selectPeriod,
    selectSeason,
    selectAllocation,
    selectModelConstants,
  ],
  (farms, catalog, reactors, period, season, allocation, constants) =>
    simulateSystem({ farms, catalog, reactors, period, season, allocation, constants }),
);

export const selectSystemTotals = createSelector([selectSystemResult], (r) => r.totals);
export const selectSystemWarnings = createSelector([selectSystemResult], (r) => r.warnings);
export const selectFarmResults = createSelector([selectSystemResult], (r) => r.farms);
export const selectReactorResults = createSelector([selectSystemResult], (r) => r.reactors);
export const selectSpeciesResults = createSelector([selectSystemResult], (r) => r.species);

/**
 * Довідкові величини розмірів реактора (для карток розміру): геометрія і Q взимку
 * при Tᵢ вибраного режиму (психро — без обігріву, Q = 0).
 */
export const selectReactorSizeReference = createSelector(
  [selectModelConstants, (_state: State, modeId: OperatingModeId) => modeId],
  (constants, modeId) => {
    const mode = constants.operatingModes[modeId];
    return REACTOR_SIZE_IDS.map((sizeId) => {
      const size = constants.reactorSizes[sizeId];
      const geometry = reactorGeometry(size, constants.heat);
      const winterHeatLoss = mode.heated
        ? reactorHeatLossW(
            geometry,
            constants.heat,
            mode.innerTempC,
            constants.heat.outdoorTempC.winter,
          )
        : NO_HEAT_LOSS;
      return { size, geometry, heated: mode.heated, winterHeatLoss };
    });
  },
);

export const selectReactorTotals = createSelector([selectReactorResults], sumReactorResults);

export const selectFarmResultById = (state: State, id: FarmId | null) =>
  id === null ? undefined : selectFarmResults(state).find((f) => f.id === id);

export const selectReactorResultById = (state: State, id: ReactorId | null) =>
  id === null ? undefined : selectReactorResults(state).find((r) => r.id === id);

export type EnergyFormulaTerm = {
  kindId: AnimalKindId;
  name: string;
  count: number;
  manureTPerYear: number;
  biogasM3PerT: number;
  methaneShare: number;
};

/** Дані для формули E (F1–F4, R12, N1, N2) з підставленими числами. */
export const selectEnergyFormula = createSelector(
  [selectAnimalKinds, selectSystemResult, selectModelConstants],
  (kinds, result, constants) => ({
    period: result.period,
    terms: result.species.flatMap((species): EnergyFormulaTerm[] => {
      const kind = kinds.find((k) => k.id === species.kindId);
      return kind
        ? [
            {
              kindId: kind.id,
              name: kind.name,
              count: species.count,
              manureTPerYear: kind.manureTPerYear,
              biogasM3PerT: kind.biogasM3PerT,
              methaneShare: kind.methaneShare,
            },
          ]
        : [];
    }),
    methaneEnergyKWhPerM3: constants.energy.methaneEnergyKWhPerM3,
    efficiency: constants.energy.chpElectricEfficiency,
    totals: result.totals,
    reactors: result.reactors,
  }),
);

/** Реактор для формули обігріву: відкритий у редакторі → перший з обігрівом → перший. */
export const selectFormulaReactor = (
  state: State & { ui: { editingReactorId: ReactorId | null } },
) => {
  const reactors = selectReactorResults(state);
  const editingId = state.ui.editingReactorId;
  return reactors.find((r) => r.id === editingId) ?? reactors.find((r) => r.heated) ?? reactors[0];
};

/** Константи для формули обігріву H1–H3. */
export const selectHeatFormulaConstants = createSelector(
  [selectModelConstants, selectSystemResult],
  (constants, result) => ({
    heat: constants.heat,
    hoursInDay: constants.period.hoursInDay,
    period: result.period,
  }),
);

export const selectScenarioName = (state: State) => state.simulation.scenarioName;

/** Скільки господарств використовують кожен вид (для попередження при видаленні). */
export const selectKindUsage = createSelector([selectFarms], (farms) => {
  const usage: Record<AnimalKindId, number> = {};
  for (const farm of farms) {
    for (const kindId of Object.keys(farm.animals)) usage[kindId] = (usage[kindId] ?? 0) + 1;
  }
  return usage;
});

/** Частини сценарію для збереження (без дати — її додає persistence). */
export const selectScenarioParts = createSelector(
  [
    selectFarms,
    selectReactors,
    selectAnimalKinds,
    (state: State) => state.simulation,
    (state: State & { ui: { view: SystemView } }) => state.ui.view,
  ],
  (farms, reactors, animalKinds, simulation, view): ScenarioParts => ({
    name: simulation.scenarioName,
    farms,
    reactors,
    animalKinds,
    simulation: {
      period: simulation.period,
      season: simulation.season,
      allocation: simulation.allocation,
      efficiencyOverride: simulation.efficiencyOverride,
    },
    view,
  }),
);

import { createSelector } from '@reduxjs/toolkit';
import { REACTOR_SIZE_IDS } from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import { reactorHeatLossW } from '@/shared/helpers/biogas/heat';
import { reactorGeometry } from '@/shared/helpers/biogas/reactors';
import { simulateSystem } from '@/shared/helpers/biogas/system';
import type { ModelConstants } from '@/types';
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

/** Довідкові величини розмірів реактора (для карток розміру): геометрія і Q взимку. */
export const selectReactorSizeReference = createSelector([selectModelConstants], (constants) =>
  REACTOR_SIZE_IDS.map((sizeId) => {
    const size = constants.reactorSizes[sizeId];
    const geometry = reactorGeometry(size, constants.heat);
    return { size, geometry, winterHeatLoss: reactorHeatLossW(geometry, constants.heat, true) };
  }),
);

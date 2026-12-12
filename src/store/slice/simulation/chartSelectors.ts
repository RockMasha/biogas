import { createSelector } from '@reduxjs/toolkit';
import { CHART_COLORS } from '@/shared/consts/chartColors';
import { safeRatio } from '@/shared/helpers/biogas/energy';
import { foldCategories, splitProducedEnergy, type CategorySlice } from '@/shared/helpers/chart';
import { selectAnimalKinds } from '../animalCatalog/selectors';
import { selectSystemResult } from './selectors';

const OTHER_KINDS_LABEL = 'Інші види';

/** Додає кожному сегменту частку від суми (для легенди донатів). */
const withShares = (slices: readonly CategorySlice[]) => {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  return slices.map((s) => ({ ...s, share: safeRatio(s.value, total) }));
};

/** Дані для подання «Графіки» (усе вже в одиницях вибраного періоду). */
export const selectChartData = createSelector(
  [selectSystemResult, selectAnimalKinds],
  (result, kinds) => {
    const t = result.totals;
    return {
      period: result.period,
      season: result.season,
      /** Усі реактори психрофільні — обігріву немає в жодному сезоні */
      noHeatedReactors: result.reactors.length > 0 && result.reactors.every((r) => !r.heated),
      // Без тварин попередження про обігрів — шум (достатньо «немає тварин»)
      heatingExceedsProduction:
        result.warnings.heatingExceedsProduction && !result.warnings.noAnimals,
      // Eₘₐₓ — не окремий стовпчик, а межа-риска над стовпчиком «E вироблено»
      system: [
        {
          id: 'produced',
          name: 'E вироблено',
          value: t.producedKWh,
          ceiling: t.maxKWh,
          color: CHART_COLORS.electric,
        },
        {
          id: 'demand',
          name: 'E потр',
          value: t.demandKWh,
          ceiling: null,
          color: CHART_COLORS.demand,
        },
      ],
      maxKWh: t.maxKWh,
      farms: result.farms.map((f) => ({
        id: f.id,
        name: f.name,
        color: f.color,
        received: f.allocatedKWh,
        demand: f.demandKWh,
        selfSufficiencyPercent: f.selfSufficiencyPercent,
      })),
      heatSplit: {
        producedKWh: t.producedKWh,
        ...splitProducedEnergy(t.producedKWh, t.heatingKWh),
      },
      reactors: result.reactors.map((r) => ({
        id: r.id,
        name: r.name,
        inflow: r.inflowT,
        capacity: r.capacityT,
        loadShare: r.loadShare,
      })),
      species: withShares(
        foldCategories(
          result.species.map((s) => {
            const order = kinds.findIndex((k) => k.id === s.kindId);
            return {
              id: s.kindId,
              name: kinds[order]?.name ?? s.kindId,
              value: s.contributionKWh,
              order,
            };
          }),
          OTHER_KINDS_LABEL,
        ),
      ),
      farmShares: withShares(
        result.farms
          .filter((f) => f.contributionKWh > 0)
          .map((f) => ({ id: f.id, name: f.name, value: f.contributionKWh, color: f.color })),
      ),
      totalProducedKWh: t.producedKWh,
    };
  },
);

export type ChartData = ReturnType<typeof selectChartData>;

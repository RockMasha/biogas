import { createSelector } from '@reduxjs/toolkit';
import {
  operatingModeLabels,
  reactorSizeLabels,
  reactorTypeLabels,
  seasonLabels,
} from '@/shared/consts/dictionaries';
import { W_PER_KW } from '@/shared/consts/units';
import { displaySeason } from '@/shared/helpers/biogas/period';
import { formatPlain, periodSuffix } from '@/shared/helpers/format';
import { kStatus, kStatusLabel } from '@/shared/helpers/status';
import { selectAnimalKinds } from '../animalCatalog/selectors';
import { selectFarms } from '../farms/selectors';
import { selectReactorTotals, selectSystemResult } from './selectors';

// Рядки таблиць для CSV і «Копіювати»: фіксовані одиниці (кВт·год, т) без автопрефіксів,
// щоб у Excel стовпці були числовими й порівнюваними.

const percent = (value: number | null) => formatPlain(value, 1);

export const selectFarmTableRows = createSelector(
  [selectSystemResult, selectAnimalKinds, selectFarms],
  (result, kinds, farms): string[][] => {
    const suffix = periodSuffix[result.period];
    const speciesKinds = result.species.flatMap((s) => kinds.filter((k) => k.id === s.kindId));
    const header = [
      'Господарство',
      ...speciesKinds.map((k) => `${k.name}, голів`),
      `M, т${suffix}`,
      `E (внесок), кВт·год${suffix}`,
      `E отримано, кВт·год${suffix}`,
      `E_потр, кВт·год${suffix}`,
      'K, %',
      'Статус',
    ];
    const rows = result.farms.map((f) => {
      const animals = farms.find((farm) => farm.id === f.id)?.animals ?? {};
      return [
        f.name,
        ...speciesKinds.map((k) => formatPlain(animals[k.id] ?? 0, 0)),
        formatPlain(f.manureT),
        formatPlain(f.contributionKWh),
        formatPlain(f.allocatedKWh),
        formatPlain(f.demandKWh),
        percent(f.selfSufficiencyPercent),
        kStatusLabel[kStatus(f.selfSufficiencyPercent)],
      ];
    });
    const t = result.totals;
    const total = [
      'Разом',
      ...result.species.map((s) => formatPlain(s.count, 0)),
      formatPlain(t.manureT),
      formatPlain(t.producedKWh),
      formatPlain(Math.max(0, t.netKWh)),
      formatPlain(t.demandKWh),
      percent(t.selfSufficiencyPercent),
      kStatusLabel[kStatus(t.selfSufficiencyPercent)],
    ];
    return [header, ...rows, total];
  },
);

export const selectReactorTableRows = createSelector(
  [selectSystemResult, selectReactorTotals],
  (result, totals): string[][] => {
    const suffix = periodSuffix[result.period];
    const header = [
      'Реактор',
      'Тип',
      'Режим',
      'Tᵢ, °C',
      'k',
      'Розмір',
      'Обігрів',
      'V, м³',
      'HRT, діб',
      `M_max, т${suffix}`,
      `M_r, т${suffix}`,
      `M_оброб, т${suffix}`,
      'Завантаження, %',
      `Q (${seasonLabels[displaySeason(result.period, result.season)].toLowerCase()}), кВт`,
      `E_обігр, кВт·год${suffix}`,
    ];
    const rows = result.reactors.map((r) => [
      r.name,
      reactorTypeLabels[r.typeId],
      operatingModeLabels[r.modeId],
      formatPlain(r.innerTempC),
      formatPlain(r.yieldFactor),
      reactorSizeLabels[r.sizeId],
      r.heated ? 'з обігрівом' : 'без обігріву',
      formatPlain(r.geometry.volumeM3, 0),
      formatPlain(r.hrtDays),
      formatPlain(r.capacityT),
      formatPlain(r.inflowT),
      formatPlain(r.processedT),
      percent(r.loadShare === null ? null : r.loadShare * 100),
      formatPlain(r.heatLoss.totalW / W_PER_KW),
      formatPlain(r.heatingKWh),
    ]);
    const total = [
      'Разом',
      '',
      '',
      '',
      '',
      '',
      '',
      formatPlain(totals.volumeM3, 0),
      '',
      formatPlain(totals.capacityT),
      formatPlain(totals.inflowT),
      formatPlain(totals.processedT),
      percent(totals.loadShare === null ? null : totals.loadShare * 100),
      formatPlain(totals.heatLossW / W_PER_KW),
      formatPlain(totals.heatingKWh),
    ];
    return [header, ...rows, total];
  },
);

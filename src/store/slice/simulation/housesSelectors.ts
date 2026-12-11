import { createSelector } from '@reduxjs/toolkit';
import { isArticleAnimalId } from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import { HOUSE_ICONS_MAX, REACTOR_BUBBLES_MAX } from '@/shared/consts/ui';
import { PERCENT } from '@/shared/consts/units';
import { safeRatio } from '@/shared/helpers/biogas/energy';
import { clamp01 } from '@/shared/helpers/scale';
import { kStatus } from '@/shared/helpers/status';
import type { AnimalKind } from '@/types';
import { selectAnimalKinds } from '../animalCatalog/selectors';
import { selectFarms } from '../farms/selectors';
import { selectSystemResult } from './selectors';

const sliderMaxFor = (kind: AnimalKind): number =>
  isArticleAnimalId(kind.id) ? env.sliderMax[kind.id] : env.sliderMax.custom;

/** Кількість іконок ∝ N: від 1 (якщо N > 0) до HOUSE_ICONS_MAX при N = межі слайдера. */
const iconsFor = (count: number, kind: AnimalKind): number =>
  count <= 0
    ? 0
    : Math.min(
        HOUSE_ICONS_MAX,
        Math.max(1, Math.round((HOUSE_ICONS_MAX * count) / sliderMaxFor(kind))),
      );

/** Дані для ілюстрації «Доміки» (docs/REQUIREMENTS.md, розділ 6). */
export const selectHousesScene = createSelector(
  [selectSystemResult, selectFarms, selectAnimalKinds],
  (result, farms, kinds) => {
    const maxProcessed = result.reactors.reduce((max, r) => Math.max(max, r.processedT), 0);
    const snowing = result.period !== 'year' && result.season === 'winter';
    return {
      period: result.period,
      season: result.season,
      snowing,
      heatingActive: result.heatingActive,
      selfSufficiencyPercent: result.totals.selfSufficiencyPercent,
      farms: result.farms.map((farmResult) => {
        const animals = farms.find((f) => f.id === farmResult.id)?.animals ?? {};
        return {
          id: farmResult.id,
          name: farmResult.name,
          color: farmResult.color,
          selfSufficiencyPercent: farmResult.selfSufficiencyPercent,
          status: kStatus(farmResult.selfSufficiencyPercent),
          /** Яскравість вікон 0–1: K = 100 % і більше — повністю світяться */
          windowGlow: clamp01((farmResult.selfSufficiencyPercent ?? 0) / PERCENT),
          animals: kinds
            .filter((kind) => (animals[kind.id] ?? 0) > 0)
            .map((kind) => {
              const count = animals[kind.id] ?? 0;
              return {
                kindId: kind.id,
                name: kind.name,
                icon: kind.icon,
                count,
                icons: iconsFor(count, kind),
              };
            }),
        };
      }),
      reactors: result.reactors.map((r) => ({
        id: r.id,
        name: r.name,
        sizeId: r.sizeId,
        heated: r.heated,
        loadShare: r.loadShare,
        fill: clamp01(r.loadShare ?? 0),
        overflow: (r.loadShare ?? 0) > 1,
        surplusT: r.surplusT,
        bubbles: Math.round(REACTOR_BUBBLES_MAX * (safeRatio(r.processedT, maxProcessed) ?? 0)),
        steam: r.heated && result.heatingActive,
        heatingKWh: r.heatingKWh,
      })),
    };
  },
);

export type HousesScene = ReturnType<typeof selectHousesScene>;

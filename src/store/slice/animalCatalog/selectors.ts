import { createSelector } from '@reduxjs/toolkit';
import { defaultAnimalKinds } from '@/shared/consts/dictionaries';
import type { AnimalKind, AnimalKindId } from '@/types';
import type { AnimalCatalogState } from './animalCatalogSlice';

type State = { animalCatalog: AnimalCatalogState };

export const selectAnimalKinds = (state: State) => state.animalCatalog.kinds;

export const selectAnimalKindById = (state: State, id: AnimalKindId) =>
  state.animalCatalog.kinds.find((k) => k.id === id);

const isSameParams = (a: AnimalKind, b: AnimalKind): boolean =>
  a.manureTPerYear === b.manureTPerYear &&
  a.biogasM3PerT === b.biogasM3PerT &&
  a.methaneShare === b.methaneShare;

/** id видів зі статті, параметри яких змінено (для кнопки «повернути як у статті»). */
export const selectModifiedArticleKindIds = createSelector([selectAnimalKinds], (kinds) =>
  kinds
    .filter((kind) => {
      const original = defaultAnimalKinds.find((d) => d.id === kind.id);
      return original !== undefined && !isSameParams(kind, original);
    })
    .map((kind) => kind.id),
);

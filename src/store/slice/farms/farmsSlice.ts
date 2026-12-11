import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { farmColorAt } from '@/shared/consts/farmColors';
import { createId } from '@/shared/helpers/id';
import type { AnimalCounts, AnimalKindId, Farm, FarmId } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';
import { customKindRemoved } from '../animalCatalog/animalCatalogSlice';

export type FarmsState = {
  items: Farm[];
};

const FARM_NAME_PREFIX = 'Господарство';
const COPY_SUFFIX = '(копія)';

/** Нове господарство — порожнє, з назвою «Господарство N». */
const makeEmptyFarm = (id: FarmId, index: number): Farm => ({
  id,
  name: `${FARM_NAME_PREFIX} ${index + 1}`,
  color: farmColorAt(index),
  animals: {},
  consumptionKWhPerYear: 0,
});

const initialState: FarmsState = {
  items: [makeEmptyFarm(createId('farm'), 0)],
};

const withoutKind = (animals: AnimalCounts, kindId: AnimalKindId): AnimalCounts =>
  Object.fromEntries(Object.entries(animals).filter(([id]) => id !== kindId));

const findFarm = (state: FarmsState, id: FarmId): Farm | undefined =>
  state.items.find((f) => f.id === id);

export const farmsSlice = createSlice({
  name: 'farms',
  initialState,
  reducers: {
    farmAdded: {
      reducer: (state, action: PayloadAction<{ id: FarmId }>) => {
        state.items.push(makeEmptyFarm(action.payload.id, state.items.length));
      },
      prepare: () => ({ payload: { id: createId('farm') } }),
    },
    farmCloned: {
      reducer: (state, action: PayloadAction<{ id: FarmId; sourceId: FarmId }>) => {
        const source = findFarm(state, action.payload.sourceId);
        if (!source) return;
        state.items.push({
          ...source,
          id: action.payload.id,
          name: `${source.name} ${COPY_SUFFIX}`,
          color: farmColorAt(state.items.length),
          animals: { ...source.animals },
        });
      },
      prepare: (sourceId: FarmId) => ({ payload: { id: createId('farm'), sourceId } }),
    },
    farmRemoved: (state, action: PayloadAction<FarmId>) => {
      state.items = state.items.filter((f) => f.id !== action.payload);
    },
    farmRenamed: (state, action: PayloadAction<{ id: FarmId; name: string }>) => {
      const farm = findFarm(state, action.payload.id);
      if (farm) farm.name = action.payload.name;
    },
    farmColorChanged: (state, action: PayloadAction<{ id: FarmId; color: string }>) => {
      const farm = findFarm(state, action.payload.id);
      if (farm) farm.color = action.payload.color;
    },
    farmAnimalCountSet: (
      state,
      action: PayloadAction<{ id: FarmId; kindId: AnimalKindId; count: number }>,
    ) => {
      const farm = findFarm(state, action.payload.id);
      if (farm) farm.animals[action.payload.kindId] = Math.max(0, action.payload.count);
    },
    farmAnimalRemoved: (state, action: PayloadAction<{ id: FarmId; kindId: AnimalKindId }>) => {
      const farm = findFarm(state, action.payload.id);
      if (farm) farm.animals = withoutKind(farm.animals, action.payload.kindId);
    },
    farmConsumptionSet: (state, action: PayloadAction<{ id: FarmId; kWhPerYear: number }>) => {
      const farm = findFarm(state, action.payload.id);
      if (farm) farm.consumptionKWhPerYear = Math.max(0, action.payload.kWhPerYear);
    },
  },
  extraReducers: (builder) => {
    // Видалений власний вид зникає з усіх ферм.
    builder
      .addCase(customKindRemoved, (state, action) => {
        for (const farm of state.items) farm.animals = withoutKind(farm.animals, action.payload);
      })
      .addCase(scenarioLoaded, (state, action) => {
        state.items = action.payload.farms;
      })
      .addCase(scenarioReset, () => initialState);
  },
});

export const {
  farmAdded,
  farmCloned,
  farmRemoved,
  farmRenamed,
  farmColorChanged,
  farmAnimalCountSet,
  farmAnimalRemoved,
  farmConsumptionSet,
} = farmsSlice.actions;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { defaultAnimalKinds, isArticleAnimalId } from '@/shared/consts/dictionaries';
import { createId } from '@/shared/helpers/id';
import type { AnimalIcon, AnimalKind, AnimalKindId, AnimalParams } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';

export type AnimalCatalogState = {
  kinds: AnimalKind[];
};

export type CustomKindDraft = AnimalParams & {
  name: string;
  icon: AnimalIcon;
  source: string;
};

export type AnimalKindChanges = Partial<AnimalParams> &
  Partial<Pick<AnimalKind, 'name' | 'icon' | 'source'>>;

const initialState: AnimalCatalogState = {
  kinds: defaultAnimalKinds,
};

export const animalCatalogSlice = createSlice({
  name: 'animalCatalog',
  initialState,
  reducers: {
    customKindAdded: {
      reducer: (state, action: PayloadAction<AnimalKind>) => {
        state.kinds.push(action.payload);
      },
      prepare: (draft: CustomKindDraft) => ({
        payload: { ...draft, id: createId('kind'), origin: 'custom' as const },
      }),
    },
    kindUpdated: (
      state,
      action: PayloadAction<{ id: AnimalKindId; changes: AnimalKindChanges }>,
    ) => {
      const kind = state.kinds.find((k) => k.id === action.payload.id);
      if (!kind) return;
      // Для видів зі статті змінюються лише параметри формули; назва й джерело — фіксовані.
      const { name, icon, source, ...params } = action.payload.changes;
      Object.assign(kind, params);
      if (kind.origin === 'custom') {
        if (name !== undefined) kind.name = name;
        if (icon !== undefined) kind.icon = icon;
        if (source !== undefined) kind.source = source;
      }
    },
    articleKindReset: (state, action: PayloadAction<AnimalKindId>) => {
      const original = defaultAnimalKinds.find((k) => k.id === action.payload);
      const index = state.kinds.findIndex((k) => k.id === action.payload);
      if (original && index >= 0) state.kinds[index] = { ...original };
    },
    customKindRemoved: (state, action: PayloadAction<AnimalKindId>) => {
      if (isArticleAnimalId(action.payload)) return;
      state.kinds = state.kinds.filter((k) => k.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scenarioLoaded, (state, action) => {
        state.kinds = action.payload.animalKinds;
      })
      .addCase(scenarioReset, () => initialState);
  },
});

export const { customKindAdded, kindUpdated, articleKindReset, customKindRemoved } =
  animalCatalogSlice.actions;
